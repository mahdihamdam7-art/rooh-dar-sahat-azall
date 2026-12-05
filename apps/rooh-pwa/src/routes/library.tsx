import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { pageHead } from "@/lib/head";
import { str } from "@/lib/schema";

export const Route = createFileRoute("/library")({
  head: () => pageHead("کتابخانه", "کتاب، مقاله و وب‌منبع با حاشیه‌نویسی و وضعیت راستی‌آزمایی."),
  component: () => (
    <RecordModule
      kind="reference"
      titleLabel="عنوان اثر"
      bodyLabel="یادداشت"
      addText="منبع"
      filterKey="type"
      fields={[
        {
          key: "type",
          label: "نوع",
          type: "select",
          options: ["کتاب", "مقاله", "وب‌منبع", "فصل کتاب", "پایان‌نامه"],
        },
        { key: "authors", label: "نویسنده(ها)" },
        { key: "year", label: "سال", dir: "ltr" },
        { key: "publisher", label: "ناشر/نشریه" },
        { key: "url", label: "URL", type: "url" },
        { key: "doi", label: "DOI (فقط همان‌طور که در خود منبع آمده)", dir: "ltr" },
        {
          key: "verify",
          label: "وضعیت راستی‌آزمایی",
          type: "select",
          options: ["بررسی‌نشده", "راستی‌آزمایی‌شده", "مشکوک"],
        },
        { key: "annotations", label: "حاشیه‌نویسی", type: "textarea" },
      ]}
      renderMeta={(r) =>
        str(r, "doi") ? (
          <a
            className="mt-1 block truncate text-xs text-primary underline"
            dir="ltr"
            target="_blank"
            rel="noreferrer"
            href={`https://doi.org/${encodeURIComponent(str(r, "doi"))}`}
          >
            doi: {str(r, "doi")}
          </a>
        ) : null
      }
      emptyText="منبعی ثبت نشده. فقط منابعی را وارد کنید که خودتان دیده‌اید."
    />
  ),
});
