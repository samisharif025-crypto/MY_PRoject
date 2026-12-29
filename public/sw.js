const CACHE_NAME = "hew-pwa-v1";
const CORE_ASSETS = [
  "/manifest.webmanifest",
  "/icons/hew-180.png",
  "/icons/hew-192.png",
  "/icons/hew-512.png",
  "/icons/hew-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const response = await fetch("/");
    if (!response.ok) throw new Error("Could not precache the app shell.");
    const html = await response.clone().text();
    const assets = Array.from(
      html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g),
      (match) => match[1],
    );
    const cache = await caches.open(CACHE_NAME);
    await cache.put("/", response);
    await cache.addAll([...CORE_ASSETS, ...assets]);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => name.startsWith("hew-pwa-") && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (
    request.method !== "GET"
    || url.origin !== self.location.origin
    || url.pathname.startsWith("/api/")
    || url.pathname.startsWith("/owner-settings/")
    || url.pathname === "/sw.js"
  ) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cachedResponse = await caches.match(request);
      if (cachedResponse) return cachedResponse;
      if (request.mode === "navigate") {
        const appShell = await caches.match("/");
        if (appShell) return appShell;
      }
      return new Response("This page is unavailable offline.", {
        status: 503,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
  })());
});
