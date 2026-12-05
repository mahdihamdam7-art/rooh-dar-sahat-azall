// Light UI preferences in localStorage (personal data stays in IndexedDB).
import { useEffect, useState } from "react";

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

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw
      ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) }
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
export function saveSettings(s: Settings) {
  localStorage.setItem(KEY, JSON.stringify(s));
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
  red: "oklch(0.6 0.13 28)",
  blue: "oklch(0.62 0.09 250)",
  black: "oklch(0.55 0.01 80)",
  white: "oklch(0.93 0.015 85)",
  purple: "oklch(0.6 0.1 305)",
  yellow: "oklch(0.82 0.11 95)",
  green: "oklch(0.64 0.09 150)",
  orange: "oklch(0.7 0.12 55)",
  pink: "oklch(0.74 0.08 355)",
  gray: "oklch(0.68 0.01 80)",
  brown: "oklch(0.58 0.07 55)",
  turquoise: "oklch(0.7 0.08 195)",
};
