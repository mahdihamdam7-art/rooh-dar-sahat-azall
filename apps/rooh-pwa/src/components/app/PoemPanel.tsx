import { POEMS } from "@/lib/poems";

/** A fixed, readable poetry selection; verses never rotate or randomize. */
export function PoemPanel({ compact = false }: { compact?: boolean }) {
  return (
    <section
      dir="rtl"
      aria-label="گزیدهٔ ثابت شعر فارسی"
      className={`mx-auto w-full max-w-2xl ${compact ? "my-4" : "my-7"}`}
    >
      <div className="mb-3 flex items-center justify-center gap-3">
        <span className="h-px w-8 bg-primary/50" />
        <h2 className="font-display text-sm font-semibold tracking-wide text-primary sm:text-base">
          گزیده‌ای از سخن شاعران
        </h2>
        <span className="h-px w-8 bg-primary/50" />
      </div>
      <div className="grid gap-3">
        {POEMS.map((poem) => (
          <article
            key={poem.poet + poem.verse}
            className="rounded-xl border border-primary/25 bg-card/80 px-4 py-3 text-center shadow-sm"
          >
            <p className="font-display text-sm leading-8 text-foreground sm:text-base sm:leading-9">
              {poem.verse.split(" / ").map((hemistich, index) => (
                <span key={hemistich}>
                  {index > 0 && <br />}
                  {hemistich}
                </span>
              ))}
            </p>
            <p className="mt-2 text-xs font-medium text-primary">— {poem.poet}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
