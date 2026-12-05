import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { Section } from "@/components/app/ui";

export const Route = createFileRoute("/languages")({
  head: () => ({
    meta: [
      { title: "زبان و مهارت | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "واژگان انگلیسی آکادمیک و آلمانی." },
    ],
  }),
  component: Languages,
});

function Languages() {
  return (
    <div className="space-y-5">
      <Section title="دفتر واژگان">
        <p className="mb-3 text-sm leading-7 text-muted-foreground">
          واژه، ترجمه، مثال واقعی از منبع و وضعیت یادگیری را ثبت کن. برای حفظ دقت، مثال و ترجمهٔ
          تولیدشده با AI را بدون بررسی منبع قطعی تلقی نکن.
        </p>
        <RecordModule
          kind="vocab"
          titleLabel="واژه یا عبارت"
          bodyLabel="معنا و ترجمه"
          addText="واژه"
          filterKey="language"
          fields={[
            {
              key: "language",
              label: "زبان",
              type: "select",
              options: ["انگلیسی آکادمیک", "آلمانی"],
            },
            { key: "pronunciation", label: "تلفظ" },
            { key: "partOfSpeech", label: "نقش دستوری" },
            { key: "example", label: "مثال", type: "textarea" },
            { key: "source", label: "منبع مثال" },
            {
              key: "status",
              label: "وضعیت",
              type: "select",
              options: ["جدید", "در حال یادگیری", "یادگرفته‌شده"],
            },
          ]}
          emptyText="واژه‌ای ثبت نشده است."
        />
      </Section>
      <Section title="روش پیشنهادی">
        <div className="card p-4 text-sm leading-8 text-muted-foreground">
          برای هر واژه یک مثال از متن درسی خودت اضافه کن؛ سپس آن را در جمله‌ای تازه به کار ببر.
          واژه‌های دشوار را به فلش‌کارت کلاس هوشمند هم منتقل کن تا در مرور فاصله‌دار دیده شوند.
        </div>
      </Section>
    </div>
  );
}
