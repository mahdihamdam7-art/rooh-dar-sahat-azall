// Navigation registry for every module. Labels have fa/en for structural English support.
import {
  BookOpen,
  Brain,
  CalendarDays,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Home,
  Languages,
  Library,
  MessagesSquare,
  Network,
  NotebookPen,
  Palette,
  Archive,
  Search,
  Settings,
  Stethoscope,
  Microscope,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

export interface ModuleLink {
  to: string;
  fa: string;
  en: string;
  icon: LucideIcon;
}

export const MODULES: ModuleLink[] = [
  { to: "/", fa: "داشبورد", en: "Dashboard", icon: Home },
  { to: "/university", fa: "دانشگاه", en: "University", icon: GraduationCap },
  { to: "/classroom", fa: "کلاس هوشمند", en: "Smart class", icon: BookOpen },
  { to: "/encyclopedia", fa: "دانشنامه", en: "Encyclopedia", icon: Brain },
  { to: "/library", fa: "کتابخانه", en: "Library", icon: Library },
  { to: "/research", fa: "پژوهشگاه", en: "Research", icon: Microscope },
  { to: "/journal", fa: "دفتر اندیشه", en: "Journal", icon: NotebookPen },
  { to: "/circle", fa: "محفل اندیشه", en: "Thought circle", icon: MessagesSquare },
  { to: "/clinic", fa: "آزمایشگاه بالینی", en: "Clinical lab", icon: Stethoscope },
  { to: "/map", fa: "نقشهٔ دانش", en: "Knowledge map", icon: Network },
  { to: "/languages", fa: "زبان و مهارت", en: "Languages", icon: Languages },
  { to: "/calendar", fa: "تقویم", en: "Calendar", icon: CalendarDays },
  { to: "/colors", fa: "رنگ و نماد", en: "Colors & symbols", icon: Palette },
  { to: "/search", fa: "جست‌وجو", en: "Search", icon: Search },
  { to: "/archive", fa: "آرشیو و پشتیبان", en: "Archive & backup", icon: Archive },
  { to: "/settings", fa: "تنظیمات", en: "Settings", icon: Settings },
  { to: "/guide", fa: "راهنما", en: "Guide", icon: HelpCircle },
];

export const BOTTOM_NAV: ModuleLink[] = [
  MODULES[0]!,
  MODULES[1]!,
  MODULES[2]!,
  MODULES[6]!,
  { to: "/more", fa: "همه", en: "All", icon: LayoutGrid },
];
export { FlaskConical };
