import { siteData } from "../data/siteData.js";
import kn from "./kn.js";
import hi from "./hi.js";

const packs = { kn, hi };
export const languages = [["en", "English"], ["kn", "ಕನ್ನಡ"], ["hi", "हिन्दी"]];

export function getLanguage() {
  try {
    const saved = window.localStorage.getItem("hew-language");
    return packs[saved] ? saved : "en";
  } catch {
    return "en";
  }
}

export function setLanguage(code) {
  try {
    window.localStorage.setItem("hew-language", code);
    window.location.reload();
  } catch {
    // Storage is blocked: stay in English.
  }
}

export function applyLanguage(code) {
  const pack = packs[code];
  if (!pack) return;
  const { nav, services, steps, highlights, headline, ...text } = pack;
  Object.assign(siteData, text, {
    headlineLines: [{ before: headline, accent: "", after: "" }],
    navigation: siteData.navigation.map((item, i) => ({ ...item, label: nav[i] })),
    services: siteData.services.map((item, i) => ({ ...item, name: services[i][0], detail: services[i][1] })),
    workSteps: siteData.workSteps.map((item, i) => ({ ...item, title: steps[i][0], detail: steps[i][1] })),
    highlights: siteData.highlights.map((item, i) => ({ ...item, title: highlights[i][0], detail: highlights[i][1] })),
  });
}
