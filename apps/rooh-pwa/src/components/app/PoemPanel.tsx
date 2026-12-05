import { POEMS } from "@/lib/poems";

/** A quiet, fixed selection of well-known Persian couplets; never randomized. */
export function PoemPanel({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      dir="rtl"
      aria-label="گزیدهٔ شعر فارسی"
      className={`mx-auto w-full max-w-2xl border-y border-primary/20 text-center ${compact ? "py-3" : "my-7 py-4"}`}
    >
      <p className="font-display text-sm leading-8 text-parchment sm:text-base">
        «{POEMS[0].verse}»
      </p>
      <p className="mt-1 text-[0.7rem] text-primary/80">— {POEMS[0].poet}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[0.68rem] text-muted-foreground">
        {POEMS.slice(1).map((poem) => (
          <span key={poem.poet + poem.verse}>
            {poem.poet}: {poem.verse}
          </span>
        ))}
      </div>
    </aside>
  );
}
