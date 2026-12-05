import { createFileRoute, Link } from "@tanstack/react-router";
import { ArtFrame } from "@/components/app/ArtFrame";
import { PoemPanel } from "@/components/app/PoemPanel";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "حیرتِ روح در ساحتِ ازل — سفر به ژرفای درون" },
      { name: "description", content: "سفر به ژرفای درون" },
      { property: "og:title", content: "حیرتِ روح در ساحتِ ازل" },
      { property: "og:description", content: "سفر به ژرفای درون" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,color-mix(in_oklab,var(--bronze)_16%,transparent),transparent_60%)]"
      />
      <div className="relative flex w-full max-w-md flex-col items-center">
        <ArtFrame />
        <h1 className="mt-9 font-display text-[2.6rem] leading-[1.35] text-parchment">
          حیرتِ روح در ساحتِ ازل
        </h1>
        <div aria-hidden className="my-4 flex items-center gap-3 text-primary/70">
          <span className="h-px w-12 bg-primary/40" />
          <span className="text-xs">◆</span>
          <span className="h-px w-12 bg-primary/40" />
        </div>
        <p className="font-display text-xl text-primary">سفر به ژرفای درون</p>
        <PoemPanel section="welcome" />
        <Link
          to="/"
          className="mt-10 inline-flex items-center justify-center rounded-full border border-primary/70 px-10 py-3 font-display text-lg text-primary shadow-[var(--frame-glow)] transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          ورود به ژرفا
        </Link>
      </div>
    </main>
  );
}
