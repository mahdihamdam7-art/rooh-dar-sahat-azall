export const SYMBOL_COLORS = [
  { key: "red", label: "سرخ", hex: "#9B443D", accent: "oklch(0.6 0.13 28)" },
  { key: "blue", label: "آبی", hex: "#426A91", accent: "oklch(0.62 0.09 250)" },
  { key: "black", label: "سیاه", hex: "#292727", accent: "oklch(0.55 0.01 80)" },
  { key: "white", label: "سفید", hex: "#E9E4D9", accent: "oklch(0.93 0.015 85)" },
  { key: "purple", label: "بنفش", hex: "#775A8C", accent: "oklch(0.6 0.1 305)" },
  { key: "yellow", label: "زرد", hex: "#D0A84D", accent: "oklch(0.82 0.11 95)" },
  { key: "green", label: "سبز", hex: "#547A60", accent: "oklch(0.64 0.09 150)" },
  { key: "orange", label: "نارنجی", hex: "#BE7541", accent: "oklch(0.7 0.12 55)" },
  { key: "pink", label: "صورتی", hex: "#C58B9D", accent: "oklch(0.74 0.08 355)" },
  { key: "gray", label: "خاکستری", hex: "#777777", accent: "oklch(0.68 0.01 80)" },
  { key: "brown", label: "قهوه‌ای", hex: "#765541", accent: "oklch(0.58 0.07 55)" },
  { key: "turquoise", label: "فیروزه‌ای", hex: "#4D9691", accent: "oklch(0.7 0.08 195)" },
] as const;

export type SymbolColorKey = (typeof SYMBOL_COLORS)[number]["key"];

export const SYMBOL_COLOR_BY_KEY = Object.fromEntries(
  SYMBOL_COLORS.map((color) => [color.key, color]),
) as Record<SymbolColorKey, (typeof SYMBOL_COLORS)[number]>;
