// Light UI preferences in localStorage (personal data stays in IndexedDB).
import { useEffect, useState } from "react";
import { SYMBOL_COLORS } from "./symbol-colors";

export interface Settings {
  lang: "fa" | "en";
  fontScale: number; // 0.9 – 1.25
  bodyFont: "vazirmatn" | "system";
  density: "comfortable" | "compact";
  reduceMotion: boolean;
  frame: "arch" | "rect" | "none";
  accent: string; // key of SYMBOL_COLORS or "gold"
  aiConsent: boolean;
}
export const DEFAULT_SETTINGS: Settings = {
  lang: "fa",
  fontScale: 1,
  bodyFont: "vazirmatn",
  density: "comfortable",
  reduceMotion: false,
  frame: "arch",
  accent: "gold",
  aiConsent: false,
};
const KEY = "heyrat-rooh-settings-v1";
const bus = new EventTarget();

export function normalizeSettings(raw: unknown): Settings {
  const value =
    raw && typeof raw === "object" ? (raw as Partial<Settings>) : ({} as Partial<Settings>);
  const validFrame = value.frame === "rect" || value.frame === "none" ? value.frame : "arch";
  return {
    lang: value.lang === "en" ? "en" : "fa",
    fontScale:
      typeof value.fontScale === "number" && Number.isFinite(value.fontScale)
        ? Math.min(1.25, Math.max(0.9, value.fontScale))
        : DEFAULT_SETTINGS.fontScale,
    bodyFont: value.bodyFont === "system" ? "system" : "vazirmatn",
    density: value.density === "compact" ? "compact" : "comfortable",
    reduceMotion: value.reduceMotion === true,
    frame: validFrame,
    accent:
      typeof value.accent === "string" &&
      Object.prototype.hasOwnProperty.call(ACCENTS, value.accent)
        ? value.accent
        : DEFAULT_SETTINGS.accent,
    aiConsent: value.aiConsent === true,
  };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalizeSettings(JSON.parse(raw)) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
export function saveSettings(s: Settings) {
  localStorage.setItem(KEY, JSON.stringify(normalizeSettings(s)));
  bus.dispatchEvent(new Event("change"));
}
export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const [s, set] = useState<Settings>(DEFAULT_SETTINGS);
  useEffect(() => {
    const load = () => set(loadSettings());
    load();
    bus.addEventListener("change", load);
    return () => bus.removeEventListener("change", load);
  }, []);
  return [s, (patch) => saveSettings({ ...loadSettings(), ...patch })];
}

export const ACCENTS: Record<string, string> = {
  gold: "oklch(0.76 0.085 80)",
  ...Object.fromEntries(SYMBOL_COLORS.map((color) => [color.key, color.accent])),
};
