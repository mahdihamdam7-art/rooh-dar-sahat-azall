import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Section, Empty } from "@/components/app/ui";
import { ModuleArtwork } from "@/components/app/ModuleArtwork";
import { getSrs } from "@/lib/flashcards";
import { faDate, pageHead } from "@/lib/head";
import { MODULES } from "@/lib/modules";
import { str } from "@/lib/schema";
import { isDue } from "@/lib/srs";
import { useRecords } from "@/lib/use-records";

export const Route = createFileRoute("/")({
  head: () => pageHead("داشبورد", "نمای کلی فعالیت، درس‌ها، مرورها و پژوهش‌ها."),
  component: Dashboard,
});

const KIND_PATH: Record<string, string> = {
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
  case: "/clinic",
  attempt: "/clinic",
  node: "/map",
  vocab: "/languages",
  langlog: "/languages",
  task: "/calendar",
  color: "/colors",
};

function Dashboard() {
  const { list } = useRecords();
  const all = useMemo(() => (list ?? []).filter((r) => !r.archived), [list]);
  const due = all.filter((r) => r.kind === "flashcard" && isDue(getSrs(r))).length;
  const courses = all.filter((r) => r.kind === "course").slice(0, 4);
  const projects = all
    .filter((r) => r.kind === "project" && str(r, "status") !== "پایان‌یافته")
    .slice(0, 3);
  const upcoming = all
    .filter(
      (r) => r.kind === "assignment" && str(r, "due") >= new Date().toISOString().slice(0, 10),
    )
    .sort((a, b) => str(a, "due").localeCompare(str(b, "due")))
    .slice(0, 3);
  const recent = all.filter((r) => r.kind !== "chat" && r.kind !== "link").slice(0, 5);

  return (
    <div>
      <ModuleArtwork name="cosmic" caption="محفل اندیشه · جست‌وجوی معنا در پهنهٔ شناخت" />
      <div className="mb-6 grid grid-cols-3 gap-2">
        <Stat label="مرور موعددار" value={due} to="/classroom" />
        <Stat
          label="درس‌ها"
          value={all.filter((r) => r.kind === "course").length}
          to="/university"
        />
        <Stat label="کل مدخل‌ها" value={all.length} to="/search" />
      </div>

      {due > 0 && (
        <Link to="/classroom" className="card mb-6 block border-primary/50 p-4">
          <span className="font-display text-primary">
            {due.toLocaleString("fa-IR")} فلش‌کارت آمادهٔ مرور است
          </span>
        </Link>
      )}

      <Section title="درس‌های جاری">
        {courses.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {courses.map((c) => (
              <li key={c.id} className="card p-3">
                <p className="truncate font-display">{c.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {[str(c, "instructor"), str(c, "day"), str(c, "start")]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>هنوز درسی ثبت نشده.</Empty>
        )}
      </Section>

      {upcoming.length > 0 && (
        <Section title="تکالیف و آزمون‌های پیش رو">
          <ul className="space-y-2">
            {upcoming.map((a) => (
              <li key={a.id} className="card grid grid-cols-[minmax(0,1fr)_auto] gap-2 p-3">
                <span className="truncate">{a.title}</span>
                <span className="text-xs text-primary">{faDate(str(a, "due"))}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="پروژه‌های پژوهشی">
        {projects.length ? (
          <ul className="space-y-2">
            {projects.map((p) => (
              <li key={p.id} className="card p-3">
                <p className="truncate font-display">{p.title}</p>
                {str(p, "next") && (
                  <p className="truncate text-xs text-muted-foreground">
                    گام بعد: {str(p, "next")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>پروژهٔ فعالی نیست.</Empty>
        )}
      </Section>

      <Section title="موارد اخیر">
        {recent.length ? (
          <ul className="space-y-1">
            {recent.map((r) => (
              <li key={r.id}>
                <Link
                  to={KIND_PATH[r.kind] ?? "/search"}
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-border/50 py-2 text-sm"
                >
                  <span className="truncate">{r.title || "بی‌عنوان"}</span>
                  <span className="text-xs text-muted-foreground">{faDate(r.updatedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>هنوز چیزی ثبت نشده. از میانبرهای زیر شروع کنید.</Empty>
        )}
      </Section>

      <Section title="میانبرها">
        <ModuleGrid />
      </Section>
    </div>
  );
}

function Stat({ label, value, to }: { label: string; value: number; to: string }) {
  return (
    <Link to={to} className="card p-3 text-center">
      <p className="font-display text-2xl text-primary">{value.toLocaleString("fa-IR")}</p>
      <p className="truncate text-[0.7rem] text-muted-foreground">{label}</p>
    </Link>
  );
}

export function ModuleGrid() {
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {MODULES.slice(1).map((m) => {
        const Icon = m.icon;
        return (
          <li key={m.to}>
            <Link
              to={m.to}
              className="card flex flex-col items-center gap-2 p-3 text-center text-xs transition-colors"
              style={{ borderColor: m.accent === "#292727" ? "#777777" : `${m.accent}66` }}
            >
              <span className="rounded-full p-2" style={{ backgroundColor: `${m.accent}20` }}>
                <Icon
                  className="size-5"
                  strokeWidth={1.65}
                  style={{ color: m.accent === "#292727" ? "#E9E4D9" : m.accent }}
                />
              </span>
              <span className="line-clamp-1">{m.fa}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
