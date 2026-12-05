export function pageHead(title: string, description: string) {
  const t = `${title} | حیرتِ روح در ساحتِ ازل`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
export const WEEKDAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
/** JS getDay() (0=Sunday) → index in WEEKDAYS (0=Saturday). */
export function persianWeekdayIndex(d: Date): number {
  return (d.getDay() + 1) % 7;
}
export function faDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });
}
