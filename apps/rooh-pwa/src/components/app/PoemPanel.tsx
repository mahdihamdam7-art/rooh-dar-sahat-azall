import { POEMS, POEM_BY_SECTION } from "@/lib/poems";

/** One stable verse per screen; never render the whole poetry collection at once. */
export function PoemPanel({ compact = false, section = "/" }: { compact?: boolean; section?: string }) {
  const poem = POEMS[POEM_BY_SECTION[section] ?? 0]!;
  return (
    <section dir="rtl" aria-label="شعر این بخش" className={`mx-auto w-full max-w-2xl ${compact ? "my-4" : "my-7"}`}>
      <article className="poem-plaque mx-auto px-5 py-4 text-center">
        <p className="mb-2 font-display text-[0.68rem] tracking-[0.18em] text-primary/75">گزیدهٔ سخن</p>
        <p className="font-display text-sm leading-8 text-foreground sm:text-base sm:leading-9">
          {poem.verse.split(" / ").map((hemistich, index) => (
            <span key={hemistich}>{index > 0 && <br />}{hemistich}</span>
          ))}
        </p>
        <p className="mt-2 text-xs font-medium text-primary">— {poem.poet}</p>
      </article>
    </section>
  );
}
