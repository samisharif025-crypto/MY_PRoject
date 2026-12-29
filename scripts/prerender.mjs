import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { build, createServer } from "vite";

const outputDirectory = path.resolve("dist");

await build();

const vite = await createServer({
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true },
});

try {
  const [{ default: App }, { getCanonicalUrl, getServicePage, getStructuredData, servicePages, siteData }] =
    await Promise.all([
      vite.ssrLoadModule("/src/App.jsx"),
      vite.ssrLoadModule("/src/data/siteData.js"),
    ]);
  const baseHtml = await readFile(path.join(outputDirectory, "index.html"), "utf8");
  const publicRoutes = [{ path: "/", page: null }, ...servicePages.map((page) => ({ path: page.path, page }))];
  const sitemapXml = await readFile(path.resolve("public/sitemap.xml"), "utf8");
  const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  const canonicalUrls = publicRoutes.map(({ page }) => getCanonicalUrl(page));

  if (
    !sitemapXml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"') ||
    sitemapUrls.length !== canonicalUrls.length ||
    new Set(sitemapUrls).size !== sitemapUrls.length ||
    canonicalUrls.some((url) => !sitemapUrls.includes(url))
  ) {
    throw new Error("public/sitemap.xml must contain each canonical page URL exactly once.");
  }

  for (const route of [...publicRoutes, { path: "/owner-settings", page: null, private: true }]) {
    const page = route.page || getServicePage(route.path);
    const title = route.private ? `Owner Settings | ${siteData.businessName}` : page ? page.title : siteData.pageTitle;
    const description = route.private
      ? "Private owner settings for Hassan Engineering Works."
      : page ? page.description : siteData.metaDescription;
    const canonicalUrl = route.private ? `${siteData.siteUrl}/owner-settings` : getCanonicalUrl(page);
    const markup = renderToString(React.createElement(App, { pathname: route.path }));
    let html = baseHtml
      .replace('<div id="root"></div>', `<div id="root">${markup}</div>`)
      .replaceAll("__SEO_TITLE__", escapeHtml(title))
      .replaceAll("__SEO_DESCRIPTION__", escapeHtml(description))
      .replaceAll("__SEO_URL__", escapeHtml(canonicalUrl))
      .replace("__SEO_SCHEMA__", route.private ? "{}" : JSON.stringify(getStructuredData(page)));
    if (route.private) {
      html = html
        .replace('<meta name="robots" content="index, follow, max-image-preview:large" />', '<meta name="robots" content="noindex,nofollow" />')
        .replace(/<link rel="canonical" href="[^"]*" \/>/, "")
        .replace(/<link rel="preload" as="image" href="[^"]*" fetchpriority="high" \/>/, "");
    }

    const routeDirectory = route.path === "/"
      ? outputDirectory
      : path.join(outputDirectory, route.path.slice(1));
    await mkdir(routeDirectory, { recursive: true });
    await writeFile(path.join(routeDirectory, "index.html"), html);
  }
} finally {
  await vite.close();
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
