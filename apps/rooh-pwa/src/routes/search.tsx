import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Empty } from "@/components/app/ui";
import { faDate } from "@/lib/head";
import { matchesQuery, str } from "@/lib/schema";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "جست‌وجوی سراسری | حیرتِ روح در ساحتِ ازل" },
      { name: "description", content: "جست‌وجو در همهٔ یادداشت‌ها و داده‌ها." },
    ],
  }),
  component: SearchPage,
});

const PATHS: Record<string, string> = {
  semester: "/university",
  course: "/university",
  assignment: "/university",
  source: "/classroom",
  study: "/classroom",
  flashcard: "/classroom",
  entry: "/encyclopedia",
  reference: "/library",
  project: "/research",
  journal: "/journal",
  chat: "/circle",
  case: "/clinic",
  attempt: "/clinic",
  node: "/map",
  link: "/map",
  vocab: "/languages",
  langlog: "/languages",
  task: "/calendar",
  color: "/colors",
};

function SearchPage() {
  const { list, error } = useRecords();
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return (list ?? [])
      .filter((record) => !record.archived && matchesQuery(record, q))
      .slice(0, 100);
  }, [list, query]);

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="sr-only">عبارت جست‌وجو</span>
        <input
          className="input w-full"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="جست‌وجو در عنوان، متن، برچسب و فیلدها…"
          autoComplete="off"
        />
      </label>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {query.trim() ? (
        results.length ? (
          <ul className="space-y-2">
            {results.map((record) => (
              <li key={record.id} className="card p-3">
                <Link to={PATHS[record.kind] ?? "/"} className="font-display text-primary">
                  {record.title || "بی‌عنوان"}
                </Link>
                <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">
                  {record.body}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span>{record.kind}</span>
                  <span>{faDate(record.updatedAt)}</span>
                  {record.labels.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
                {record.tags.length > 0 && (
                  <p className="mt-1 text-xs">{record.tags.join(" · ")}</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>نتیجه‌ای پیدا نشد.</Empty>
        )
      ) : (
        <Empty>عبارت جست‌وجو را بنویس تا در داده‌های محلی همهٔ بخش‌ها جست‌وجو شود.</Empty>
      )}
    </div>
  );
}
