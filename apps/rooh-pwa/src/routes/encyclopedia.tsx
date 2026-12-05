import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/encyclopedia")({
  head: () => pageHead("دانشنامه", "دانشنامهٔ شخصی روان‌شناسی و علوم مرتبط با برچسب‌گذاری معرفتی."),
  component: () => (
    <div className="space-y-6">
      <ModuleArtwork name="life" caption="دانشنامه · مرزهای زندگی و آگاهی" />
      <RecordModule
        kind="entry"
        titleLabel="عنوان مدخل"
        bodyLabel="شرح مدخل"
        addText="مدخل"
        filterKey="category"
        fields={[
          { key: "category", label: "دسته", type: "select", options: CATEGORIES },
          { key: "en", label: "معادل انگلیسی", dir: "ltr" },
          { key: "evidence", label: "شواهد (فقط آنچه منبع دارد)", type: "textarea" },
          { key: "interpretation", label: "تفسیر و دیدگاه (جدا از شواهد)", type: "textarea" },
          { key: "sources", label: "منابع مرتبط از کتابخانه (عنوان)", type: "textarea" },
          { key: "research", label: "پژوهش‌های مرتبط", type: "textarea" },
        ]}
        emptyText="مدخلی ثبت نشده. برای پیوند مدخل‌ها به هم از «نقشهٔ دانش» استفاده کنید."
      />
    </div>
  ),
});

const CATEGORIES = [
  "روان‌شناسی عمومی",
  "روان‌شناسی زیستی",
  "روان‌شناسی شناختی",
  "روان‌شناسی رشد",
  "روان‌شناسی شخصیت",
  "روان‌شناسی اجتماعی",
  "روان‌شناسی بالینی",
  "روان‌شناسی تربیتی",
  "روان‌شناسی صنعتی/فرهنگی",
  "روان‌سنجی",
  "مشاوره",
  "روان‌شناسی تحلیلی/یونگ",
  "روش تحقیق و آمار",
  "علوم اعصاب",
  "علوم شناختی",
  "فلسفهٔ ذهن",
  "جامعه‌شناسی",
  "انسان‌شناسی",
  "فلسفه",
];
