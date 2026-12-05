// Navigation registry: every major section has a distinct Lucide symbol and a matte semantic accent.
import {
  Activity,
  Archive,
  Brain,
  BookOpen,
  CalendarDays,
  GraduationCap,
  HelpCircle,
  Home,
  Languages,
  Library,
  LayoutGrid,
  MessagesSquare,
  Microscope,
  Network,
  NotebookPen,
  Palette,
  Search,
  Settings,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { SYMBOL_COLOR_BY_KEY, type SymbolColorKey } from "./symbol-colors";

export interface ModuleLink {
  to: string;
  fa: string;
  en: string;
  icon: LucideIcon;
  accent: string;
}

const accent = (key: SymbolColorKey) => SYMBOL_COLOR_BY_KEY[key].hex;
const gold = "#B99A63";

export const MODULES: ModuleLink[] = [
  { to: "/", fa: "داشبورد", en: "Dashboard", icon: Home, accent: accent("white") },
  {
    to: "/university",
    fa: "دانشگاه",
    en: "University",
    icon: GraduationCap,
    accent: accent("blue"),
  },
  {
    to: "/classroom",
    fa: "کلاس هوشمند",
    en: "Smart class",
    icon: BookOpen,
    accent: accent("yellow"),
  },
  {
    to: "/encyclopedia",
    fa: "دانشنامه",
    en: "Encyclopedia",
    icon: Brain,
    accent: accent("purple"),
  },
  { to: "/library", fa: "کتابخانه", en: "Library", icon: Library, accent: accent("brown") },
  {
    to: "/research",
    fa: "پژوهشگاه",
    en: "Research",
    icon: Microscope,
    accent: accent("turquoise"),
  },
  { to: "/analysis", fa: "آزمایشگاه تحلیل", en: "Analysis lab", icon: Activity, accent: gold },
  { to: "/journal", fa: "دفتر اندیشه", en: "Journal", icon: NotebookPen, accent: accent("pink") },
  {
    to: "/circle",
    fa: "محفل اندیشه",
    en: "Thought circle",
    icon: MessagesSquare,
    accent: accent("orange"),
  },
  {
    to: "/clinic",
    fa: "آزمایشگاه بالینی",
    en: "Clinical lab",
    icon: Stethoscope,
    accent: accent("red"),
  },
  { to: "/map", fa: "نقشهٔ دانش", en: "Knowledge map", icon: Network, accent: accent("green") },
  {
    to: "/languages",
    fa: "زبان و مهارت",
    en: "Languages",
    icon: Languages,
    accent: accent("gray"),
  },
  { to: "/calendar", fa: "تقویم", en: "Calendar", icon: CalendarDays, accent: accent("black") },
  { to: "/colors", fa: "رنگ و نماد", en: "Colors & symbols", icon: Palette, accent: gold },
  { to: "/search", fa: "جست‌وجو", en: "Search", icon: Search, accent: gold },
  { to: "/archive", fa: "آرشیو و پشتیبان", en: "Archive & backup", icon: Archive, accent: gold },
  { to: "/settings", fa: "تنظیمات", en: "Settings", icon: Settings, accent: gold },
  { to: "/guide", fa: "راهنما", en: "Guide", icon: HelpCircle, accent: gold },
];

export const BOTTOM_NAV: ModuleLink[] = [
  MODULES[0]!,
  MODULES[1]!,
  MODULES[2]!,
  MODULES[6]!,
  { to: "/more", fa: "همه", en: "All", icon: LayoutGrid, accent: gold },
];
