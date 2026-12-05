import { Link, useLocation } from "@tanstack/react-router";
import { Search, Settings as SettingsIcon } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { BOTTOM_NAV, MODULES } from "@/lib/modules";
import { ACCENTS, useSettings } from "@/lib/settings";
import { PoemPanel } from "@/components/app/PoemPanel";

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [s] = useSettings();
  useEffect(() => {
    const html = document.documentElement;
    html.lang = s.lang;
    html.dir = s.lang === "fa" ? "rtl" : "ltr";
    html.style.fontSize = `${Math.round(16 * s.fontScale)}px`;
    html.dataset["density"] = s.density;
    html.dataset["motion"] = s.reduceMotion ? "reduce" : "full";
    html.dataset["bodyfont"] = s.bodyFont;
    html.style.setProperty("--primary", ACCENTS[s.accent] ?? ACCENTS["gold"] ?? "");
  }, [s]);
  if (pathname === "/welcome") return <>{children}</>;
  const current = MODULES.find((m) => m.to === pathname);
  const l = (m: { fa: string; en: string }) => (s.lang === "fa" ? m.fa : m.en);
  return (
    <div className="min-h-dvh bg-background pb-[calc(4.7rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-primary/20 bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3">
          <div className="min-w-0">
            <Link to="/welcome" className="block truncate font-display text-xs text-primary/80">حیرتِ روح در ساحتِ ازل</Link>
            <h1 className="truncate font-display text-xl text-foreground">{current ? l(current) : l({ fa: "همهٔ بخش‌ها", en: "All sections" })}</h1>
          </div>
          <div className="flex shrink-0 gap-1">
            <Link to="/search" aria-label="جست‌وجو" className="icon-btn"><Search className="size-5" /></Link>
            <Link to="/settings" aria-label="تنظیمات" className="icon-btn"><SettingsIcon className="size-5" /></Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-5">{children}</main>
      <div className="mx-auto max-w-3xl px-4"><PoemPanel compact section={pathname} /></div>
      <nav aria-label="ناوبری اصلی" className="ornate-bottom-nav fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {BOTTOM_NAV.map((m) => {
            const active = m.to === "/" ? pathname === "/" : pathname.startsWith(m.to);
            const Icon = m.icon;
            return <li key={m.to}>
              <Link to={m.to} aria-current={active ? "page" : undefined} className={`bottom-nav-link ${active ? "is-active" : ""}`}>
                <span className="bottom-nav-icon"><Icon className="size-6" strokeWidth={1.45} /></span>
                <span className="truncate">{l(m)}</span>
              </Link>
            </li>;
          })}
        </ul>
      </nav>
    </div>
  );
}
