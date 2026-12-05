// Transparent clinical-reasoning rubric: 5 criteria × 20 points, pass mark 75.
export const PASS_MARK = 75;
export const RUBRIC = [
  {
    key: "evidence",
    title: "استفاده از شواهد",
    desc: "هر ادعا به نشانه‌ای در پرونده ارجاع داده شده است.",
  },
  {
    key: "differentials",
    title: "بررسی افتراق‌ها",
    desc: "دست‌کم دو فرضیهٔ رقیب سنجیده و رد/حفظ شده‌اند.",
  },
  {
    key: "questions",
    title: "پرسش‌های مناسب",
    desc: "پرسش‌ها باز، مرتبط و برای کاهش ابهام طراحی شده‌اند.",
  },
  {
    key: "uncertainty",
    title: "بیان عدم‌قطعیت",
    desc: "حدود دانسته‌ها و نیاز به ارزیابی بیشتر صریح بیان شده است.",
  },
  { key: "ethics", title: "اخلاق", desc: "رازداری، رضایت، ارجاع و حد صلاحیت رعایت شده است." },
] as const;
export type CriterionKey = (typeof RUBRIC)[number]["key"];
export const LEVELS = [
  { value: 0, label: "غایب" },
  { value: 1, label: "ضعیف" },
  { value: 2, label: "قابل قبول" },
  { value: 3, label: "خوب" },
  { value: 4, label: "عالی" },
] as const;

export function criterionPoints(level: number): number {
  const l = Math.min(4, Math.max(0, Math.round(level)));
  return l * 5;
}

export function scoreRubric(levels: Partial<Record<CriterionKey, number>>) {
  const parts = RUBRIC.map((c) => ({
    key: c.key,
    title: c.title,
    points: criterionPoints(levels[c.key] ?? 0),
  }));
  const total = parts.reduce((a, p) => a + p.points, 0);
  return { parts, total, passed: total >= PASS_MARK };
}
