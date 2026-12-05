import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/research")({
  head: () => pageHead("پژوهشگاه", "پروژه‌های پژوهشی با پرسش، فرضیه، روش و گام بعدی."),
  component: () => (
    <RecordModule
      kind="project"
      titleLabel="عنوان پروژه"
      bodyLabel="یادداشت پژوهشی"
      addText="پروژه"
      filterKey="status"
      defaultLabels={["فرضیه"]}
      fields={[
        {
          key: "status",
          label: "وضعیت",
          type: "select",
          options: ["ایده", "طراحی", "گردآوری داده", "تحلیل", "نگارش", "پایان‌یافته"],
        },
        { key: "question", label: "پرسش پژوهش", type: "textarea" },
        { key: "hypothesis", label: "فرضیه", type: "textarea" },
        { key: "method", label: "روش", type: "textarea" },
        { key: "variables", label: "متغیرها", type: "textarea" },
        { key: "sources", label: "منابع", type: "textarea" },
        { key: "next", label: "گام بعدی" },
      ]}
      emptyText="پروژه‌ای ثبت نشده."
    />
  ),
});
