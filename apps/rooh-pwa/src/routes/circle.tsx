import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { Section } from "@/components/app/ui";

export const Route = createFileRoute("/circle")({
  head: () => ({
    meta: [
      { title: "محفل اندیشه | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "پرسش و یادداشت با لنزهای فکری." },
    ],
  }),
  component: Circle,
});

const lenses = [
  {
    name: "کارل گوستاو یونگ",
    lens: "لنز روان‌شناسی تحلیلی",
    note: "برای طرح پرسش دربارهٔ نماد، روایت و تجربهٔ درونی؛ نه جایگزین متن و آثار اصلی.",
  },
  {
    name: "زیگموند فروید",
    lens: "لنز تاریخ روان‌کاوی",
    note: "برای مقایسهٔ مفاهیم تاریخی روان‌کاوی با دیدگاه‌های معاصر و نقد شواهد.",
  },
  {
    name: "شمس تبریزی",
    lens: "لنز عرفانی و ادبی",
    note: "برای خوانش متون عرفانی و پرسش‌های تفسیری؛ جدا از ادعاهای تجربی روان‌شناسی.",
  },
];

function Circle() {
  return (
    <div className="space-y-6">
      <ModuleArtwork name="cosmic" caption="محفل اندیشه · گفت‌وگو با افق‌های فکری" />
      <Section title="لنزهای گفت‌وگو">
        <div className="grid gap-3">
          {lenses.map((person) => (
            <article className="card p-4" key={person.name}>
              <h2 className="font-display text-primary">{person.name}</h2>
              <p className="mt-1 text-sm">{person.lens}</p>
              <p className="mt-2 text-xs leading-7 text-muted-foreground">{person.note}</p>
            </article>
          ))}
        </div>
      </Section>
      <div className="card p-4">
        <h2 className="font-display">مرز اصالت</h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          گفت‌وگوهای احتمالی با این شخصیت‌ها فقط بازسازی خلاقانه و آموزشی‌اند؛ هیچ متن تازه‌ای
          نقل‌قول اصیل آنان نیست. برای نقل تاریخی، منبع و صفحهٔ دقیق لازم است. هوش مصنوعی در این
          نسخه متصل نیست.
        </p>
      </div>
      <Section title="ثبت پرسش و گفت‌وگوی پژوهشی">
        <RecordModule
          kind="chat"
          titleLabel="موضوع گفت‌وگو"
          bodyLabel="یادداشت یا پاسخ بازسازی‌شده"
          addText="ثبت پرسش"
          fields={[
            {
              key: "persona",
              label: "لنز فکری",
              type: "select",
              options: lenses.map((item) => item.name),
            },
            { key: "question", label: "پرسش", type: "textarea" },
            { key: "source", label: "اثر یا منبع مورد مطالعه" },
            { key: "page", label: "صفحه", dir: "ltr" },
            {
              key: "mode",
              label: "نوع یادداشت",
              type: "select",
              options: ["پرسش", "تفسیر شخصی", "بازسازی خلاقانه", "نقل‌قول دارای منبع"],
            },
          ]}
          defaultLabels={["نیازمند راستی‌آزمایی"]}
          emptyText="هنوز پرسشی ثبت نشده است."
        />
      </Section>
    </div>
  );
}
