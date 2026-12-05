import { createFileRoute } from "@tanstack/react-router";
import { Section } from "@/components/app/ui";
import { ACCENTS, useSettings, type Settings } from "@/lib/settings";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "تنظیمات | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "تنظیمات نمایش و حریم خصوصی." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [settings, patch] = useSettings();
  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    patch({ [key]: value } as Partial<Settings>);
  }

  return (
    <div className="space-y-6">
      <Section title="زبان و خوانایی">
        <div className="card space-y-3 p-4">
          <label className="block text-sm">
            زبان رابط
            <select
              className="input mt-2 w-full"
              value={settings.lang}
              onChange={(event) => update("lang", event.target.value as Settings["lang"])}
            >
              <option value="fa">فارسی</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="block text-sm">
            فونت متن
            <select
              className="input mt-2 w-full"
              value={settings.bodyFont}
              onChange={(event) => update("bodyFont", event.target.value as Settings["bodyFont"])}
            >
              <option value="vazirmatn">Vazirmatn</option>
              <option value="system">فونت پیش‌فرض دستگاه</option>
            </select>
          </label>
          <label className="block text-sm">
            اندازهٔ نوشته: {settings.fontScale.toFixed(2)}
            <input
              className="mt-2 w-full"
              type="range"
              min="0.9"
              max="1.25"
              step="0.05"
              value={settings.fontScale}
              onChange={(event) => update("fontScale", Number(event.target.value))}
            />
          </label>
        </div>
      </Section>

      <Section title="ظاهر و دسترس‌پذیری">
        <div className="card space-y-3 p-4">
          <label className="block text-sm">
            تراکم صفحه
            <select
              className="input mt-2 w-full"
              value={settings.density}
              onChange={(event) => update("density", event.target.value as Settings["density"])}
            >
              <option value="comfortable">راحت</option>
              <option value="compact">فشرده</option>
            </select>
          </label>
          <label className="block text-sm">
            قاب صفحهٔ هنری
            <select
              className="input mt-2 w-full"
              value={settings.frame}
              onChange={(event) => update("frame", event.target.value as Settings["frame"])}
            >
              <option value="arch">قوس</option>
              <option value="rect">مستطیل</option>
              <option value="none">بدون قاب</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span>کاهش حرکت و انیمیشن</span>
            <input
              type="checkbox"
              checked={settings.reduceMotion}
              onChange={(event) => update("reduceMotion", event.target.checked)}
            />
          </label>
          <div>
            <p className="text-sm">رنگ تأکیدی</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.keys(ACCENTS).map((key) => (
                <button
                  type="button"
                  className={
                    "rounded-full border px-3 py-2 text-xs " +
                    (settings.accent === key
                      ? "border-primary text-primary"
                      : "border-border text-muted-foreground")
                  }
                  key={key}
                  onClick={() => update("accent", key)}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section title="هوش مصنوعی و حریم خصوصی">
        <div className="card space-y-3 p-4">
          <p className="text-sm leading-7 text-muted-foreground">
            هیچ سرویس هوش مصنوعی در این نسخه متصل نیست. فعال‌کردن رضایت به‌تنهایی چیزی را ارسال یا
            فعال نمی‌کند؛ اتصال واقعی و توضیح داده‌های ارسالی باید جداگانه ارائه شود.
          </p>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span>اجازهٔ آینده برای استفادهٔ اختیاری از AI</span>
            <input
              type="checkbox"
              checked={settings.aiConsent}
              onChange={(event) => update("aiConsent", event.target.checked)}
            />
          </label>
          <p className="text-xs text-muted-foreground">
            داده‌های اصلی در IndexedDB همین مرورگر ذخیره می‌شوند. این به معنی رمزگذاری اختصاصی یا
            پشتیبان ابری نیست؛ برای پشتیبان‌گیری به بخش آرشیو برو.
          </p>
        </div>
      </Section>
    </div>
  );
}
