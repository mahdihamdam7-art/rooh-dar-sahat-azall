import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { Section, Empty } from "@/components/app/ui";
import { str } from "@/lib/schema";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "نقشهٔ دانش | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "پیوند دادن مفهوم‌ها و ایده‌ها." },
    ],
  }),
  component: KnowledgeMap,
});

function KnowledgeMap() {
  const { list: nodes } = useRecords("node");
  const { list: links } = useRecords("link");
  const activeNodes = (nodes ?? []).filter((node) => !node.archived);
  const activeLinks = (links ?? []).filter((link) => !link.archived);

  return (
    <div className="space-y-6">
      <Section title="گره‌های دانش">
        <p className="mb-3 text-sm text-muted-foreground">
          هر مفهوم یا پرسش را به‌عنوان یک گره ثبت کن؛ از عنوان‌های کوتاه و یکتا استفاده کن.
        </p>
        <RecordModule
          kind="node"
          titleLabel="نام مفهوم"
          bodyLabel="شرح کوتاه"
          addText="گره تازه"
          fields={[
            { key: "domain", label: "حوزه" },
            {
              key: "kind",
              label: "نوع",
              type: "select",
              options: ["مفهوم", "پرسش", "نظریه", "منبع", "پژوهش"],
            },
          ]}
          emptyText="گرهی ثبت نشده است."
        />
      </Section>
      <Section title="پیوندها">
        <RecordModule
          kind="link"
          titleLabel="عنوان رابطه"
          bodyLabel="توضیح رابطه"
          addText="پیوند تازه"
          fields={[
            { key: "from", label: "از گره" },
            {
              key: "relation",
              label: "نوع رابطه",
              type: "select",
              options: [
                "مرتبط با",
                "پیش‌نیاز",
                "نقد می‌کند",
                "پشتیبانی می‌کند",
                "تعارض دارد",
                "نمونه‌ای از",
              ],
            },
            { key: "to", label: "به گره" },
            { key: "source", label: "منبع یا شاهد رابطه" },
          ]}
          emptyText="پیوندی ثبت نشده است."
        />
      </Section>
      <Section title="نمای پیوندهای ثبت‌شده">
        {activeLinks.length ? (
          <ul className="space-y-2">
            {activeLinks.map((link) => (
              <li className="card p-3" key={link.id}>
                <p className="font-display">
                  {str(link, "from") || "گره مبدأ نامشخص"}{" "}
                  <span className="text-primary">← {str(link, "relation") || "مرتبط با"} →</span>{" "}
                  {str(link, "to") || "گره مقصد نامشخص"}
                </p>
                {link.body && <p className="mt-1 text-xs text-muted-foreground">{link.body}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>هنوز پیوندی میان گره‌ها ثبت نشده است.</Empty>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          {activeNodes.length.toLocaleString("fa-IR")} گره فعال ·{" "}
          {activeLinks.length.toLocaleString("fa-IR")} پیوند فعال
        </p>
      </Section>
    </div>
  );
}
