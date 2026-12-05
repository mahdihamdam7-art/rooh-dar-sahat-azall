import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { Section, Empty } from "@/components/app/ui";
import { getSrs, withSrs } from "@/lib/flashcards";
import { getMedia, putMedia, putRecord } from "@/lib/db";
import { makeRecord } from "@/lib/schema";
import { isDue, review, type Grade } from "@/lib/srs";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/classroom")({
  head: () => ({
    meta: [
      { title: "کلاس هوشمند | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "خواندن PDF، یادداشت و مرور فعال." },
    ],
  }),
  component: Classroom,
});

function Classroom() {
  const { list: sources } = useRecords("source");
  const { list: cards } = useRecords("flashcard");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [answerVisible, setAnswerVisible] = useState(false);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState("");

  const activeSources = useMemo(
    () => (sources ?? []).filter((source) => !source.archived),
    [sources],
  );
  const selectedSource = activeSources.find((source) => source.id === selectedSourceId) ?? null;
  const pages = useMemo(() => {
    if (!selectedSource?.body) return [];
    return selectedSource.body
      .split(/(?=\[صفحهٔ \d+\]\n)/)
      .filter(Boolean)
      .map((block, index) => {
        const match = block.match(/^\[صفحهٔ (\d+)\]\n/);
        return {
          number: match?.[1] ? Number(match[1]) : index + 1,
          text: block.replace(/^\[صفحهٔ \d+\]\n/, "").trim(),
        };
      });
  }, [selectedSource]);
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setPdfUrl(null);
    setPdfError("");
    if (!selectedSourceId) return;
    void getMedia(selectedSourceId)
      .then((media) => {
        if (!active) return;
        if (!media) {
          setPdfError("فایل اصلی در ذخیره‌سازی محلی پیدا نشد؛ متن استخراج‌شده همچنان در دسترس است.");
          return;
        }
        objectUrl = URL.createObjectURL(media.blob);
        setPdfUrl(objectUrl);
      })
      .catch(() => {
        if (active) setPdfError("بازکردن فایل اصلی ممکن نشد؛ متن استخراج‌شده را می‌توانی بخوانی.");
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [selectedSourceId]);

  const dueCards = useMemo(
    () => (cards ?? []).filter((card) => isDue(getSrs(card))).slice(0, 20),
    [cards],
  );
  const current = dueCards[0];

  async function importPdf(file: File) {
    if (file.size > 25 * 1024 * 1024) {
      setMessage("حجم فایل باید کمتر از ۲۵ مگابایت باشد.");
      return;
    }
    setBusy(true);
    setMessage("در حال استخراج متن و شمارهٔ صفحه‌ها…");
    try {
      const pdfjs = await import("pdfjs-dist");
      const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
        .promise;
      const pages: string[] = [];
      try {
        if (pdf.numPages > 500) throw new Error("این فایل بیش از ۵۰۰ صفحه دارد.");
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber);
          const content = await page.getTextContent();
          const text = content.items.map((item) => ("str" in item ? item.str : "")).join(" ");
          pages.push("[صفحهٔ " + pageNumber + "]\n" + text);
        }
      } finally {
        await pdf.destroy();
      }
      const record = makeRecord("source", {
        title: file.name,
        body: pages.join("\n\n"),
        tags: ["PDF"],
        data: { fileName: file.name, pageCount: pdf.numPages, mediaKey: file.name },
      });
      await putMedia({
        key: record.id,
        blob: file,
        name: file.name,
        type: file.type || "application/pdf",
      });
      await putRecord({ ...record, data: { ...record.data, mediaKey: record.id } });
      setMessage("فایل ثبت شد؛ " + pdf.numPages.toLocaleString("fa-IR") + " صفحه استخراج شد.");
    } catch (error) {
      setMessage(
        error instanceof Error ? "استخراج انجام نشد: " + error.message : "استخراج PDF ناموفق بود.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function gradeCard(grade: Grade) {
    if (!current) return;
    await putRecord(withSrs(current, review(getSrs(current), grade)));
    setAnswerVisible(false);
  }

  return (
    <div className="space-y-6">
      <ModuleArtwork name="piano" caption="کلاس هوشمند · مکث، تمرکز و یادگیری" />
      <Section title="منابع درسی">
        <div className="card space-y-3 p-4">
          <p className="text-sm text-muted-foreground">
            PDF را از فایل‌های دستگاه انتخاب کن. متن استخراج‌شده با نشانگر صفحه در فضای محلی همین
            مرورگر ذخیره می‌شود.
          </p>
          <label className="btn-primary inline-flex cursor-pointer items-center justify-center">
            {busy ? "در حال پردازش…" : "افزودن فایل PDF"}
            <input
              className="sr-only"
              type="file"
              accept="application/pdf,.pdf"
              disabled={busy}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) void importPdf(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
          {message && (
            <p className="text-sm text-primary" role="status">
              {message}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            محدودیت فعلی: فایل حداکثر ۲۵ مگابایت و ۵۰۰ صفحه. فایل‌های اسکن‌شدهٔ تصویری بدون متن قابل
            استخراج، به OCR نیاز دارند.
          </p>
        </div>
        {activeSources.length ? (
          <ul className="mt-3 space-y-2">
            {activeSources.map((source) => (
              <li className="card p-3" key={source.id}>
                <button
                  type="button"
                  className="w-full text-right"
                  aria-pressed={selectedSourceId === source.id}
                  onClick={() => {
                    setSelectedSourceId(source.id);
                    setPageIndex(0);
                  }}
                >
                  <span className="block font-display">{source.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {String(source.data.pageCount ?? "—")} صفحه ·{" "}
                    {source.body.length.toLocaleString("fa-IR")} نویسهٔ استخراج‌شده
                  </span>
                  <span className="mt-2 inline-block text-xs text-primary">
                    {selectedSourceId === source.id ? "منبع انتخاب‌شده" : "خواندن متن و صفحات"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>هنوز منبعی وارد نشده است.</Empty>
        )}
        {selectedSource && (
          <div className="card mt-4 space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-primary">{selectedSource.title}</h3>
              {pdfUrl && (
                <a
                  className="text-xs underline"
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  بازکردن PDF اصلی
                </a>
              )}
            </div>
            {pdfError && <p className="text-xs text-muted-foreground">{pdfError}</p>}
            {pages.length ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <button
                    className="btn-secondary"
                    type="button"
                    disabled={pageIndex <= 0}
                    onClick={() => setPageIndex((value) => Math.max(0, value - 1))}
                  >
                    صفحهٔ قبل
                  </button>
                  <span className="text-xs text-muted-foreground">
                    صفحهٔ {pages[pageIndex]?.number ?? pageIndex + 1} از{" "}
                    {pages.length.toLocaleString("fa-IR")}
                  </span>
                  <button
                    className="btn-secondary"
                    type="button"
                    disabled={pageIndex >= pages.length - 1}
                    onClick={() => setPageIndex((value) => Math.min(pages.length - 1, value + 1))}
                  >
                    صفحهٔ بعد
                  </button>
                </div>
                <article className="min-h-40 whitespace-pre-wrap rounded-lg border border-border/70 bg-background/70 p-3 text-sm leading-8">
                  {pages[pageIndex]?.text ||
                    "در این صفحه متن قابل استخراجی وجود ندارد؛ احتمالاً صفحه تصویری یا اسکن‌شده است."}
                </article>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                متن استخراج‌شده‌ای برای این منبع در دسترس نیست.
              </p>
            )}
          </div>
        )}
      </Section>

      <Section title="مرور فاصله‌دار">
        {current ? (
          <div className="card space-y-4 p-4">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>کارت آمادهٔ مرور</span>
              <span>{dueCards.length.toLocaleString("fa-IR")} کارت</span>
            </div>
            <p className="font-display text-lg">{current.title}</p>
            {answerVisible ? (
              <p className="whitespace-pre-wrap leading-8">{current.body}</p>
            ) : (
              <button className="btn-secondary" onClick={() => setAnswerVisible(true)}>
                نمایش پاسخ
              </button>
            )}
            {answerVisible && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button className="btn-secondary" onClick={() => void gradeCard(0)}>
                  دوباره
                </button>
                <button className="btn-secondary" onClick={() => void gradeCard(1)}>
                  سخت
                </button>
                <button className="btn-primary" onClick={() => void gradeCard(2)}>
                  خوب
                </button>
                <button className="btn-primary" onClick={() => void gradeCard(3)}>
                  آسان
                </button>
              </div>
            )}
          </div>
        ) : (
          <Empty>کارت موعددار نداریم. می‌توانی از بخش فلش‌کارت یک کارت تازه بسازی.</Empty>
        )}
        <RecordModule
          kind="flashcard"
          titleLabel="روی کارت / پرسش"
          bodyLabel="پشت کارت / پاسخ"
          addText="فلش‌کارت"
          fields={[
            { key: "source", label: "منبع" },
            { key: "page", label: "شمارهٔ صفحه", dir: "ltr" },
          ]}
          emptyText="هنوز فلش‌کارتی ثبت نشده است."
        />
      </Section>

      <Section title="یادداشت، خلاصه و واژگان">
        <RecordModule
          kind="study"
          titleLabel="عنوان یادداشت"
          bodyLabel="خلاصه یا متن یادداشت"
          addText="یادداشت"
          fields={[
            {
              key: "type",
              label: "نوع",
              type: "select",
              options: ["خلاصه", "واژگان", "پرسش", "آزمون", "یادداشت"],
            },
            { key: "source", label: "منبع مرتبط" },
            { key: "pages", label: "صفحه یا بازهٔ صفحه", dir: "ltr" },
            { key: "review", label: "نیاز به بازبینی", type: "select", options: ["بله", "خیر"] },
          ]}
          emptyText="هنوز یادداشتی ثبت نشده است."
        />
        <p className="mt-3 text-xs text-muted-foreground">
          خلاصه‌سازی و تولید پرسش با هوش مصنوعی در این نسخه متصل نیست؛ یادداشت‌ها و فلش‌کارت‌ها را
          خودت ثبت می‌کنی. متن منبع بدون رضایت تو به سرویس بیرونی فرستاده نمی‌شود.
        </p>
      </Section>
    </div>
  );
}
