import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Section } from "@/components/app/ui";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { SimpleTabs } from "@/components/app/Tabs";
import { makeRecord } from "@/lib/schema";
import { putRecord } from "@/lib/db";
import {
  describeSeries,
  parseNumericSeries,
  pearsonCorrelation,
  type DescriptiveStats,
} from "@/lib/statistics";

export const Route = createFileRoute("/analysis")({
  head: () => ({
    meta: [
      { title: "آزمایشگاه تحلیل | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "ابزار مقدماتی آمار توصیفی و همبستگی پیرسون." },
    ],
  }),
  component: AnalysisLab,
});

type Mode = "descriptive" | "correlation";
type AnalysisResult =
  { mode: "descriptive"; stats: DescriptiveStats } | { mode: "correlation"; n: number; r: number };

function formatNumber(value: number | null) {
  return value === null
    ? "برای این حجم داده قابل محاسبه نیست"
    : value.toLocaleString("fa-IR", { maximumFractionDigits: 4 });
}

function resultText(result: AnalysisResult) {
  if (result.mode === "descriptive") {
    const s = result.stats;
    return [
      "تحلیل توصیفی",
      "تعداد داده‌ها: " + s.n,
      "میانگین: " + formatNumber(s.mean),
      "میانه: " + formatNumber(s.median),
      "کمینه: " + formatNumber(s.min),
      "بیشینه: " + formatNumber(s.max),
      "انحراف معیار نمونه: " + formatNumber(s.sampleStdDev),
    ].join("\n");
  }
  return [
    "همبستگی پیرسون",
    "تعداد جفت‌ها: " + result.n,
    "ضریب همبستگی r: " + formatNumber(result.r),
  ].join("\n");
}

function AnalysisLab() {
  const [mode, setMode] = useState<Mode>("descriptive");
  const [values, setValues] = useState("");
  const [xValues, setXValues] = useState("");
  const [yValues, setYValues] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [message, setMessage] = useState("");

  function calculate() {
    try {
      if (mode === "descriptive") {
        setResult({ mode, stats: describeSeries(parseNumericSeries(values)) });
      } else {
        const x = parseNumericSeries(xValues);
        const y = parseNumericSeries(yValues);
        setResult({ mode, n: x.length, r: pearsonCorrelation(x, y) });
      }
      setMessage("محاسبه انجام شد. پیش از استفادهٔ پژوهشی، داده‌ها و فرض‌های روش را بررسی کن.");
    } catch (error) {
      setResult(null);
      setMessage(error instanceof Error ? error.message : "محاسبه انجام نشد.");
    }
  }

  async function saveAnalysis() {
    if (!result) return;
    const body = resultText(result);
    await putRecord(
      makeRecord("study", {
        title:
          (result.mode === "descriptive" ? "تحلیل توصیفی" : "تحلیل همبستگی پیرسون") +
          " — " +
          new Date().toLocaleDateString("fa-IR"),
        body,
        labels: ["نیازمند راستی‌آزمایی"],
        data:
          result.mode === "descriptive"
            ? { type: "تحلیل آماری مقدماتی", method: "آمار توصیفی", sampleSize: result.stats.n }
            : {
                type: "تحلیل آماری مقدماتی",
                method: "همبستگی پیرسون",
                sampleSize: result.n,
                correlation: result.r,
              },
      }),
    );
    setMessage("گزارش در بخش کلاس هوشمند، قسمت یادداشت‌ها ذخیره شد.");
  }

  return (
    <div className="space-y-6">
      <ModuleArtwork name="duality" caption="آزمایشگاه تحلیل · دیدن رابطه‌ها و تفاوت‌ها" />
      <Section title="آزمایشگاه تحلیل مقدماتی">
        <p className="mb-4 text-sm leading-7 text-muted-foreground">
          داده‌ها فقط در همین صفحه محاسبه می‌شوند. ارقام فارسی و عربی پذیرفته‌اند؛ مقادیر را با
          فاصله، ویرگول یا نقطه‌ویرگول جدا کن.
        </p>
        <SimpleTabs
          value={mode}
          onChange={(next) => {
            setMode(next);
            setResult(null);
            setMessage("");
          }}
          tabs={[
            { id: "descriptive", label: "آمار توصیفی" },
            { id: "correlation", label: "همبستگی پیرسون" },
          ]}
        />
        {mode === "descriptive" ? (
          <label className="block text-sm">
            مجموعهٔ داده‌ها
            <textarea
              className="input mt-2 min-h-32 w-full"
              value={values}
              onChange={(event) => setValues(event.target.value)}
              placeholder="مثال: ۱۲، ۱۴، ۱۷، ۱۸، ۲۰"
              dir="auto"
            />
          </label>
        ) : (
          <div className="grid gap-3">
            <label className="block text-sm">
              متغیر X
              <textarea
                className="input mt-2 min-h-24 w-full"
                value={xValues}
                onChange={(event) => setXValues(event.target.value)}
                placeholder="مثال: ۱، ۲، ۳، ۴"
                dir="auto"
              />
            </label>
            <label className="block text-sm">
              متغیر Y؛ ترتیب جفت‌ها باید با X یکسان باشد
              <textarea
                className="input mt-2 min-h-24 w-full"
                value={yValues}
                onChange={(event) => setYValues(event.target.value)}
                placeholder="مثال: ۲، ۴، ۵، ۸"
                dir="auto"
              />
            </label>
          </div>
        )}
        <button className="btn-primary mt-4" type="button" onClick={calculate}>
          محاسبه
        </button>
        {message && (
          <p className="mt-3 text-sm text-muted-foreground" role="status">
            {message}
          </p>
        )}
      </Section>

      {result && (
        <Section title="نتیجهٔ محاسبه">
          <div className="card space-y-3 p-4">
            {result.mode === "descriptive" ? (
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["تعداد", result.stats.n],
                  ["میانگین", result.stats.mean],
                  ["میانه", result.stats.median],
                  ["کمینه", result.stats.min],
                  ["بیشینه", result.stats.max],
                  ["انحراف معیار نمونه", result.stats.sampleStdDev],
                ].map(([label, value]) => (
                  <div className="rounded-lg border border-border/70 p-3" key={String(label)}>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-1 font-display text-lg text-primary">
                      {typeof value === "number" ? formatNumber(value) : formatNumber(null)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className="text-xs text-muted-foreground">
                  {result.n.toLocaleString("fa-IR")} جفت مشاهده
                </p>
                <p className="font-display text-3xl text-primary" dir="ltr">
                  r = {result.r.toFixed(4)}
                </p>
              </>
            )}
            <button
              className="btn-secondary w-full"
              type="button"
              onClick={() => void saveAnalysis()}
            >
              ذخیرهٔ گزارش در یادداشت‌های کلاس
            </button>
          </div>
        </Section>
      )}

      <div className="card p-4">
        <h2 className="font-display text-primary">مرز تفسیر علمی</h2>
        <p className="mt-2 text-sm leading-8 text-muted-foreground">
          این ابزار برای آموزش و بررسی اولیه است، نه جایگزین نرم‌افزارهای آماری یا بررسی مفروضه‌ها.
          همبستگی پیرسون فقط رابطهٔ خطی را خلاصه می‌کند و به‌تنهایی رابطهٔ علّی را اثبات نمی‌کند.
          پیش از گزارش پژوهشی، داده‌های پرت، حجم نمونه، نوع مقیاس و مفروضه‌های آزمون را جداگانه
          بررسی کن.
        </p>
      </div>
    </div>
  );
}
