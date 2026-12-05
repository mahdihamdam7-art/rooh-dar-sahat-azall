import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RecordModule } from "@/components/app/RecordModule";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { Empty, Section } from "@/components/app/ui";
import { SYMBOL_COLORS } from "@/lib/symbol-colors";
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

interface GraphPoint {
  id: string;
  title: string;
  shortTitle: string;
  body: string;
  x: number;
  y: number;
  color: string;
}

interface GraphEdge {
  id: string;
  from: GraphPoint;
  to: GraphPoint;
  relation: string;
}

function KnowledgeMap() {
  const { list: nodes } = useRecords("node");
  const { list: links } = useRecords("link");
  const activeNodes = (nodes ?? []).filter((node) => !node.archived);
  const activeLinks = (links ?? []).filter((link) => !link.archived);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const graph = useMemo(() => {
    const visibleNodes = activeNodes.slice(0, 12);
    const points: GraphPoint[] = visibleNodes.map((node, index) => {
      const angle =
        visibleNodes.length === 1
          ? 0
          : -Math.PI / 2 + (index * Math.PI * 2) / visibleNodes.length;
      const title = node.title || "بی‌عنوان";
      return {
        id: node.id,
        title,
        shortTitle: title.length > 10 ? title.slice(0, 9) + "…" : title,
        body: node.body,
        x: visibleNodes.length === 1 ? 180 : 180 + Math.cos(angle) * 122,
        y: visibleNodes.length === 1 ? 170 : 170 + Math.sin(angle) * 122,
        color: SYMBOL_COLORS[index % SYMBOL_COLORS.length]?.hex ?? "#B99A63",
      };
    });
    const byTitle = new Map<string, GraphPoint>();
    for (const point of points) byTitle.set(point.title, point);
    const edges: GraphEdge[] = activeLinks.flatMap((link) => {
      const from = byTitle.get(str(link, "from"));
      const to = byTitle.get(str(link, "to"));
      return from && to
        ? [{ id: link.id, from, to, relation: str(link, "relation") || "مرتبط با" }]
        : [];
    });
    return { points, edges };
  }, [activeNodes, activeLinks]);

  const selected = graph.points.find((point) => point.id === selectedId);

  return (
    <div className="space-y-6">
      <ModuleArtwork name="galaxy" caption="نقشهٔ دانش · پیوندهای پنهان میان مفاهیم" />
      <Section title="نمای گرافیکی دانش">
        <p className="mb-3 text-sm leading-7 text-muted-foreground">
          گره‌ها را انتخاب کن تا شرحشان را ببینی. برای نمایش پیوند، نام گره مبدأ و مقصد باید دقیقاً
          با عنوان گره‌ها یکسان باشد.
        </p>
        {graph.points.length ? (
          <div className="card overflow-hidden p-2 sm:p-4">
            <svg
              viewBox="0 0 360 340"
              role="group"
              aria-label="نمودار تعاملی گره‌های دانش"
              className="h-auto w-full"
            >
              <circle cx="180" cy="170" r="52" fill="#B99A6310" stroke="#B99A6340" />
              <text
                x="180"
                y="174"
                textAnchor="middle"
                fill="#B99A63"
                fontSize="12"
                direction="rtl"
              >
                پیوند دانش
              </text>
              {graph.edges.map((edge) => (
                <g key={edge.id}>
                  <line
                    x1={edge.from.x}
                    y1={edge.from.y}
                    x2={edge.to.x}
                    y2={edge.to.y}
                    stroke="#B99A63"
                    strokeOpacity="0.62"
                    strokeWidth="1.7"
                  />
                </g>
              ))}
              {graph.points.map((point) => {
                const isSelected = selectedId === point.id;
                return (
                  <g
                    key={point.id}
                    role="button"
                    tabIndex={0}
                    aria-label={"انتخاب گره " + point.title}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(isSelected ? null : point.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedId(isSelected ? null : point.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={isSelected ? 31 : 28}
                      fill="#211E1A"
                      stroke={point.color}
                      strokeWidth={isSelected ? 3.5 : 2}
                    />
                    <text
                      x={point.x}
                      y={point.y + 3}
                      textAnchor="middle"
                      direction="rtl"
                      fill="#E9E4D9"
                      fontSize="10"
                      pointerEvents="none"
                    >
                      {point.shortTitle}
                    </text>
                  </g>
                );
              })}
            </svg>
            {graph.points.length < activeNodes.length && (
              <p className="px-2 pb-2 text-xs text-muted-foreground">
                برای خوانایی، در نمودار ۱۲ گرهٔ نخست نمایش داده شده‌اند؛ همهٔ گره‌ها در فهرست زیر
                باقی می‌مانند.
              </p>
            )}
          </div>
        ) : (
          <Empty>برای ساخت نقشه، ابتدا چند گرهٔ دانش ثبت کن.</Empty>
        )}
        {selected && (
          <article className="card mt-3 border-primary/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-primary">{selected.title}</h3>
              <button className="text-xs text-muted-foreground" onClick={() => setSelectedId(null)}>
                بستن
              </button>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-7">
              {selected.body || "برای این گره هنوز شرحی ثبت نشده است."}
            </p>
          </article>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          {activeNodes.length.toLocaleString("fa-IR")} گره فعال ·{" "}
          {activeLinks.length.toLocaleString("fa-IR")} پیوند ثبت‌شده ·{" "}
          {graph.edges.length.toLocaleString("fa-IR")} پیوند قابل‌نمایش
        </p>
      </Section>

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

      <Section title="پیوندهای ثبت‌شده">
        {activeLinks.length ? (
          <ul className="space-y-2">
            {activeLinks.map((link) => (
              <li className="card p-3" key={link.id}>
                <p className="font-display">
                  {str(link, "from") || "گره مبدأ نامشخص"}{" "}
                  <span className="text-primary">
                    ← {str(link, "relation") || "مرتبط با"} →
                  </span>{" "}
                  {str(link, "to") || "گره مقصد نامشخص"}
                </p>
                {link.body && <p className="mt-1 text-xs text-muted-foreground">{link.body}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>هنوز پیوندی میان گره‌ها ثبت نشده است.</Empty>
        )}
      </Section>
    </div>
  );
}
