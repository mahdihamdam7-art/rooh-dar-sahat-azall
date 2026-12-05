import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Section, Empty } from "@/components/app/ui";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { makeRecord, str } from "@/lib/schema";
import { putRecord } from "@/lib/db";
import { LEVELS, PASS_MARK, RUBRIC, scoreRubric, type CriterionKey } from "@/lib/rubric";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/clinic")({
  head: () => ({
    meta: [
      { title: "آزمایشگاه بالینی آموزشی | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "تمرین استدلال با پرونده‌های کاملاً فرضی." },
    ],
  }),
  component: Clinic,
});

const CASES = [
  {
    id: "fictional-case-01",
    title: "پروندهٔ تمرینی: افت تمرکز",
    story:
      "این روایت کاملاً ساختگی است. دانشجویی در چند هفتهٔ اخیر هنگام مطالعه تمرکز کمتری دارد. خودش می‌گوید برنامهٔ خواب و حجم تکالیفش تغییر کرده، اما هنوز اطلاعات کافی دربارهٔ زمینه و تداوم مشکل نداریم.",
    clues: ["تغییر هم‌زمان در برنامهٔ خواب", "افزایش تکالیف درسی", "گزارش شخصی از دشواری تمرکز"],
  },
  {
    id: "fictional-case-02",
    title: "پروندهٔ تمرینی: مشارکت کلاسی",
    story:
      "این روایت کاملاً ساختگی است. دانشجویی که پیش‌تر در بحث‌های کلاسی مشارکت می‌کرد، اکنون کمتر صحبت می‌کند. در گفت‌وگوی اولیه می‌گوید شیوهٔ برگزاری کلاس عوض شده و هنوز نمی‌داند از او چه انتظاری می‌رود.",
    clues: [
      "تغییر در محیط آموزشی",
      "ابهام دربارهٔ انتظارات",
      "تفاوت میان رفتار در کلاس و گفت‌وگوی فردی",
    ],
  },
  {
    id: "fictional-case-03",
    title: "پروندهٔ تمرینی: داده‌های متناقض",
    story:
      "این روایت کاملاً ساختگی است. در یک تمرین ارزیابی، پاسخ‌نامهٔ خودگزارشی با مشاهدهٔ کلاسی هم‌خوان نیست. ممکن است تفاوت موقعیت، روش سنجش یا خطای ثبت داده دخیل باشد.",
    clues: [
      "دو منبع داده با نتیجهٔ متفاوت",
      "شرایط اجرای ابزار روشن نیست",
      "اطلاعات زمینه‌ای ناقص است",
    ],
  },
  {
    id: "fictional-case-04",
    title: "پروندهٔ تمرینی: دشواری در کار گروهی",
    story:
      "این روایت کاملاً ساختگی است. اعضای یک گروه دانشجویی دربارهٔ تقسیم وظایف اختلاف دارند. روایت هر عضو از سهم دیگران متفاوت است و هنوز توافقی دربارهٔ معیار انجام کار وجود ندارد.",
    clues: ["تعریف نامشخص نقش‌ها", "گزارش‌های متفاوت اعضا", "نبود معیار مشترک برای ارزیابی کار"],
  },
];

function Clinic() {
  const { list: attempts } = useRecords("attempt");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [levels, setLevels] = useState<Partial<Record<CriterionKey, number>>>({});
  const [report, setReport] = useState("");
  const [result, setResult] = useState<ReturnType<typeof scoreRubric> | null>(null);
  const passedIds = useMemo(
    () =>
      new Set(
        (attempts ?? [])
          .filter((a) => a.data.passed === true)
          .map((a) => String(a.data.caseId ?? "")),
      ),
    [attempts],
  );
  const available = CASES.filter((item) => !passedIds.has(item.id));
  const active = CASES.find((item) => item.id === activeId) ?? null;

  function startRandom() {
    if (!available.length) return;
    const selected = available[Math.floor(Math.random() * available.length)];
    if (!selected) return;
    setActiveId(selected.id);
    setLevels({});
    setReport("");
    setResult(null);
  }

  async function submitReport() {
    if (!active) return;
    const score = scoreRubric(levels);
    const attempt = makeRecord("attempt", {
      title: active.title,
      body: report,
      data: {
        caseId: active.id,
        score: score.total,
        passed: score.passed,
        rubric: JSON.stringify(levels),
        passMark: PASS_MARK,
      },
      tags: ["پروندهٔ فرضی", score.passed ? "قبول" : "تمرین مجدد"],
    });
    await putRecord(attempt);
    setResult(score);
    setActiveId(null);
  }

  return (
    <div className="space-y-6">
      <ModuleArtwork name="shadows" caption="آزمایشگاه بالینی · مشاهده، پرسش و فهم" />
      <div className="card border-primary/40 p-4">
        <p className="font-display text-primary">آزمایشگاه یادگیری؛ نه ابزار تشخیص</p>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          همهٔ پرونده‌ها ساختگی‌اند و فقط برای تمرین پرسش‌گری، بررسی شواهد، افتراق فرضیه‌ها و اخلاق
          حرفه‌ای طراحی شده‌اند. از این بخش برای تشخیص یا درمان افراد واقعی استفاده نکن.
        </p>
      </div>
      <Section title="وضعیت تمرین">
        <div className="grid grid-cols-3 gap-2">
          <div className="card p-3 text-center">
            <p className="text-xs text-muted-foreground">پرونده‌های باقی‌مانده</p>
            <p className="mt-1 font-display text-2xl">{available.length.toLocaleString("fa-IR")}</p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-xs text-muted-foreground">تلاش‌ها</p>
            <p className="mt-1 font-display text-2xl">
              {(attempts ?? []).length.toLocaleString("fa-IR")}
            </p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-xs text-muted-foreground">قبولی‌ها</p>
            <p className="mt-1 font-display text-2xl">{passedIds.size.toLocaleString("fa-IR")}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          حد نصاب قبولی: {PASS_MARK} از ۱۰۰. پروندهٔ مردود در صف تمرین باقی می‌ماند؛ پروندهٔ
          قبول‌شده از فهرست تمرین کنار می‌رود.
        </p>
        <button className="btn-primary mt-3" onClick={startRandom} disabled={!available.length}>
          انتخاب تصادفی پرونده
        </button>
        {!available.length && (
          <p className="mt-3 text-sm text-primary">
            همهٔ پرونده‌های نمونه با موفقیت گذرانده شده‌اند.
          </p>
        )}
      </Section>

      {active && (
        <Section title={active.title}>
          <div className="card space-y-3 p-4">
            <p className="leading-8">{active.story}</p>
            <div>
              <p className="text-xs text-muted-foreground">نشانه‌های قابل مشاهده</p>
              <ul className="mt-2 list-disc space-y-1 pr-5 text-sm">
                {active.clues.map((clue) => (
                  <li key={clue}>{clue}</li>
                ))}
              </ul>
            </div>
          </div>
          <label className="mt-4 block text-sm font-medium">گزارش استدلال و پرسش‌های بعدی</label>
          <textarea
            className="input mt-2 min-h-32 w-full"
            value={report}
            onChange={(event) => setReport(event.target.value)}
            placeholder="چه داده‌ای داری؟ چه چیزی هنوز نامعلوم است؟ چه فرضیه‌های رقیبی مطرح‌اند؟"
          />
          <div className="mt-4 space-y-3">
            <p className="font-display">خودارزیابی شفاف</p>
            {RUBRIC.map((criterion) => (
              <label className="card block p-3" key={criterion.key}>
                <span className="block font-medium">{criterion.title}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{criterion.desc}</span>
                <select
                  className="input mt-2 w-full"
                  value={levels[criterion.key] ?? 2}
                  onChange={(event) =>
                    setLevels((old) => ({ ...old, [criterion.key]: Number(event.target.value) }))
                  }
                >
                  {LEVELS.map((level) => (
                    <option value={level.value} key={level.value}>
                      {level.label} — {level.value * 5} امتیاز
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button className="btn-primary mt-4" onClick={() => void submitReport()}>
            ثبت گزارش و محاسبهٔ امتیاز
          </button>
        </Section>
      )}

      {result && (
        <Section title="نتیجهٔ آخرین تلاش">
          <div className="card p-4">
            <p className="font-display text-3xl text-primary">
              {result.total.toLocaleString("fa-IR")} / ۱۰۰
            </p>
            <p className="mt-2">
              {result.passed
                ? "قبول شدی؛ پرونده به آرشیو تلاش‌های موفق می‌رود."
                : "هنوز به حد نصاب نرسیده؛ پرونده برای تمرین بعدی باقی می‌ماند."}
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {result.parts.map((part) => (
                <li key={part.key}>
                  {part.title}: {part.points} / ۲۰
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      <Section title="آرشیو تلاش‌ها">
        {(attempts ?? []).length ? (
          <ul className="space-y-2">
            {(attempts ?? []).map((attempt) => (
              <li className="card p-3" key={attempt.id}>
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate">{attempt.title}</span>
                  <span className="text-sm text-primary">
                    {str(attempt, "score")} / ۱۰۰ ·{" "}
                    {attempt.data.passed === true ? "✓ قبول" : "تمرین مجدد"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>هنوز تلاشی ثبت نشده است.</Empty>
        )}
      </Section>
    </div>
  );
}
