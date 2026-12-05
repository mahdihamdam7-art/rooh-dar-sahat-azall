import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { faDate, pageHead } from "@/lib/head";
import { str } from "@/lib/schema";

export const Route = createFileRoute("/journal")({
  head: () => pageHead("دفتر اندیشه", "یادداشت آزاد، تأمل، رؤیا و ایده با تاریخ و برچسب."),
  component: () => (
    <div className="space-y-6">
      <ModuleArtwork name="solitude" caption="دفتر اندیشه · خلوتی برای شنیدن خویشتن" />
      <RecordModule
        kind="journal"
        titleLabel="عنوان"
        bodyLabel="متن"
        addText="نوشتن"
        filterKey="type"
        defaults={{ type: "یادداشت آزاد", date: new Date().toISOString().slice(0, 10) }}
        defaultLabels={["تأمل شخصی"]}
        fields={[
          {
            key: "type",
            label: "نوع",
            type: "select",
            options: ["یادداشت آزاد", "تأمل", "رؤیا", "ایده"],
          },
          { key: "date", label: "تاریخ", type: "date" },
        ]}
        renderMeta={(r) => (
          <p className="text-xs text-primary/80">
            {str(r, "type")} · {faDate(str(r, "date") || r.createdAt)}
          </p>
        )}
        emptyText="دفتر خالی است."
      />
    </div>
  ),
});
