import type { ReactNode } from "react";
import { EPISTEMIC_LABELS, type EpistemicLabel } from "@/lib/schema";

export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mb-7">
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h2 className="truncate font-display text-lg text-primary">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function Notice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "warn";
}) {
  return (
    <div
      className={`mb-4 rounded-lg border p-3 text-sm leading-7 ${tone === "warn" ? "border-primary/50 bg-primary/5 text-foreground" : "border-border bg-card text-muted-foreground"}`}
    >
      {children}
    </div>
  );
}

export function LabelChip({ label }: { label: EpistemicLabel }) {
  const cls =
    label === "یافتهٔ تجربی" || label === "نظریهٔ علمی"
      ? "border-primary/60 text-primary"
      : label === "نیازمند راستی‌آزمایی"
        ? "border-destructive/60 text-destructive"
        : label === "تولیدشده با هوش مصنوعی"
          ? "border-accent-foreground/40 text-accent-foreground"
          : "border-border text-muted-foreground";
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[0.7rem] ${cls}`}>
      {label}
    </span>
  );
}

export function LabelPicker({
  value,
  onChange,
}: {
  value: EpistemicLabel[];
  onChange: (v: EpistemicLabel[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {EPISTEMIC_LABELS.map((l) => {
        const on = value.includes(l);
        return (
          <button
            type="button"
            key={l}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== l) : [...value, l])}
            className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${on ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
