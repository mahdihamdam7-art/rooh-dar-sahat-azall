import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { Section } from "@/components/app/ui";

export const Route = createFileRoute("/colors")({
  head: () => ({
    meta: [
      { title: "رنگ و نماد | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "دفتر شخصی رنگ‌ها و نمادها." },
    ],
  }),
  component: Colors,
});

import { SYMBOL_COLORS } from "@/lib/symbol-colors";

function Colors() {
  return (
    <div className="space-y-6">
      <Section title="دوازده رنگ نمادین">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SYMBOL_COLORS.map(({ key, label: name, hex }) => (
            <div className="card flex items-center gap-3 p-3" key={key}>
              <span
                className="size-9 shrink-0 rounded-full border border-border"
                style={{ backgroundColor: hex }}
              />
              <div className="min-w-0">
                <p className="font-display">{name}</p>
                <p className="text-xs text-muted-foreground" dir="ltr">
                  {hex}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <div className="card p-4">
        <p className="text-sm leading-7 text-muted-foreground">
          معناهای این رجیستری باید از منبع فرهنگی/تاریخی مشخص یا از تفسیر شخصی خودت بیایند. رنگ
          به‌تنهایی ویژگی شخصیت، وضعیت روانی یا تشخیص بالینی را نشان نمی‌دهد.
        </p>
      </div>
      <Section title="ثبت معنای شخصی یا منبع نماد">
        <RecordModule
          kind="color"
          titleLabel="نام رنگ یا نماد"
          bodyLabel="معنا، کاربرد یا تفسیر"
          addText="ثبت معنا"
          fields={[
            { key: "hex", label: "کد رنگ", dir: "ltr" },
            { key: "context", label: "زمینهٔ فرهنگی/تاریخی" },
            { key: "source", label: "منبع" },
            {
              key: "status",
              label: "نوع برداشت",
              type: "select",
              options: ["منبع تاریخی", "کاربرد طراحی", "تفسیر شخصی", "نیازمند بررسی"],
            },
          ]}
          defaultLabels={["تأمل شخصی"]}
          emptyText="هنوز معنایی ثبت نشده است."
        />
      </Section>
    </div>
  );
}
