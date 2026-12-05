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

const palette = [
  ["سرخ", "#9B443D"],
  ["آبی", "#426A91"],
  ["سیاه", "#292727"],
  ["سفید", "#E9E4D9"],
  ["بنفش", "#775A8C"],
  ["زرد", "#D0A84D"],
  ["سبز", "#547A60"],
  ["نارنجی", "#BE7541"],
  ["صورتی", "#C58B9D"],
  ["خاکستری", "#777777"],
  ["قهوه‌ای", "#765541"],
  ["فیروزه‌ای", "#4D9691"],
];

function Colors() {
  return (
    <div className="space-y-6">
      <Section title="دوازده رنگ نمادین">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {palette.map(([name, hex]) => (
            <div className="card flex items-center gap-3 p-3" key={name}>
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
