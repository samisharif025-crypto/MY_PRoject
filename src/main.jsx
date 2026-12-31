import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import "./design.css";
import { applyLanguage, getLanguage } from "./i18n/index.js";

const language = getLanguage();
applyLanguage(language);
document.documentElement.lang = language;

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("PWA service worker registration failed:", error);
    });
  }, { once: true });
}

const app = (
  <React.StrictMode>
    <App pathname={window.location.pathname} />
  </React.StrictMode>
);
const rootElement = document.getElementById("root");

// Prerendered HTML is English, so other languages render fresh.
if (language === "en" && rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}
