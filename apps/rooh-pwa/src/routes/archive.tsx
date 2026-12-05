import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Section } from "@/components/app/ui";
import { buildBackup, parseBackup } from "@/lib/backup";
import { clearAll, getAll, getAllMedia, putMany, putMedia } from "@/lib/db";
import { loadSettings, saveSettings } from "@/lib/settings";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/archive")({
  head: () => ({
    meta: [
      { title: "آرشیو و پشتیبان | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "خروجی و بازیابی داده‌های محلی." },
    ],
  }),
  component: Archive,
});

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("خواندن فایل ناموفق بود."));
    reader.readAsDataURL(blob);
  });
}

function Archive() {
  const { list } = useRecords();
  const [mode, setMode] = useState<"merge" | "replace">("merge");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function exportBackup() {
    setBusy(true);
    setMessage("");
    try {
      const records = await getAll();
      const mediaRows = await getAllMedia();
      const media = await Promise.all(
        mediaRows.map(async (item) => ({
          key: item.key,
          name: item.name,
          type: item.type,
          dataUrl: await blobToDataUrl(item.blob),
        })),
      );
      const backup = buildBackup(records, media, loadSettings());
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "heyrat-rooh-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("نسخهٔ پشتیبان آماده شد.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ساخت پشتیبان انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function importBackup(file: File) {
    setBusy(true);
    setMessage("");
    try {
      const parsed = parseBackup(JSON.parse(await file.text()));
      const ok = window.confirm(
        mode === "replace"
          ? "جایگزینی، همهٔ داده‌های فعلی این مرورگر را پاک می‌کند. ادامه می‌دهی؟"
          : "داده‌های پشتیبان به داده‌های فعلی افزوده می‌شوند؛ رکوردهای هم‌شناسه حفظ می‌شوند. ادامه می‌دهی؟",
      );
      if (!ok) return;
      if (mode === "replace") {
        await clearAll();
        await putMany(parsed.records);
      } else {
        const existing = await getAll();
        const known = new Set(existing.map((record) => record.id));
        await putMany(parsed.records.filter((record) => !known.has(record.id)));
      }
      for (const item of parsed.media) {
        const blob = await fetch(item.dataUrl).then((response) => response.blob());
        await putMedia({ key: item.key, name: item.name, type: item.type, blob });
      }
      if (parsed.settings) saveSettings(parsed.settings);
      setMessage(
        parsed.records.length.toLocaleString("fa-IR") +
          " رکورد بررسی شد؛ " +
          parsed.skipped.toLocaleString("fa-IR") +
          " مورد نامعتبر کنار گذاشته شد." +
          (parsed.legacy ? " قالب قدیمی شناسایی شد." : ""),
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? "بازیابی انجام نشد: " + error.message : "فایل پشتیبان معتبر نیست.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Section title="وضعیت داده‌ها">
        <div className="card p-4">
          <p className="font-display text-2xl">{(list ?? []).length.toLocaleString("fa-IR")}</p>
          <p className="text-sm text-muted-foreground">رکورد در ذخیره‌سازی محلی</p>
        </div>
      </Section>
      <Section title="گرفتن نسخهٔ پشتیبان">
        <div className="card space-y-3 p-4">
          <p className="text-sm leading-7 text-muted-foreground">
            خروجی شامل رکوردها و رسانه‌های ذخیره‌شده در IndexedDB است. فایل JSON را در مکانی امن مثل
            Files یا فضای ابری مورد اعتماد خودت نگه دار.
          </p>
          <button className="btn-primary" disabled={busy} onClick={() => void exportBackup()}>
            {busy ? "در حال پردازش…" : "ساخت و دریافت نسخهٔ پشتیبان"}
          </button>
        </div>
      </Section>
      <Section title="بازیابی نسخهٔ پشتیبان">
        <div className="card space-y-3 p-4">
          <label className="block text-sm">
            روش بازیابی
            <select
              className="input mt-2 w-full"
              value={mode}
              onChange={(event) => setMode(event.target.value as "merge" | "replace")}
            >
              <option value="merge">ادغام؛ رکوردهای هم‌شناسه حفظ شوند</option>
              <option value="replace">جایگزینی کامل داده‌های فعلی</option>
            </select>
          </label>
          <label className="btn-secondary inline-flex cursor-pointer items-center justify-center">
            انتخاب فایل پشتیبان JSON
            <input
              className="sr-only"
              type="file"
              accept="application/json,.json"
              disabled={busy}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) void importBackup(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
          {message && (
            <p className="text-sm text-primary" role="status">
              {message}
            </p>
          )}
        </div>
      </Section>
      <div className="card p-4">
        <h2 className="font-display text-primary">نکتهٔ مهم</h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          نسخهٔ پشتیبان را در دستگاهی دیگر هم نگه دار. پاک‌کردن داده‌های سایت از تنظیمات مرورگر
          می‌تواند اطلاعات محلی را حذف کند. این نسخه هنوز همگام‌سازی ابری یا رمزگذاری اختصاصی
          پشتیبان را ارائه نمی‌کند.
        </p>
      </div>
    </div>
  );
}
