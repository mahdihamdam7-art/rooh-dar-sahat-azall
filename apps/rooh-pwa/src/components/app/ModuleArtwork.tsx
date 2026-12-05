import type { CSSProperties } from "react";

const ART: Record<string, { src: string; alt: string; position?: string }> = {
  cosmic: { src: "/cosmic-seeker.jpg", alt: "جوینده‌ای در گسترهٔ کیهانی" },
  solitude: { src: "/veiled-solitude.jpg", alt: "خلوت و تنهایی" },
  shadows: { src: "/meeting-of-shadows.jpg", alt: "دیدار دو سایه" },
  galaxy: { src: "/galaxy-within.jpg", alt: "کهکشان درون" },
  pilgrim: { src: "/pilgrim-before-the-unknown.jpg", alt: "زائر پیش ناشناخته" },
  piano: { src: "/piano-in-the-mist.jpg", alt: "پیانو در مه" },
  earth: { src: "/earth-and-human-burden.jpg", alt: "زمین و بار انسان" },
  duality: { src: "/dual-nature.jpg", alt: "دوگانگی انسان" },
  life: { src: "/life-and-death.jpg", alt: "زندگی و مرگ" },
};

export function ModuleArtwork({ name, caption }: { name: keyof typeof ART; caption?: string }) {
  const art = ART[name];
  return (
    <figure className="relative mb-6 overflow-hidden rounded-xl border border-primary/25 bg-card shadow-[var(--frame-glow)]">
      <img
        src={art.src}
        alt={art.alt}
        loading="lazy"
        decoding="async"
        className="h-40 w-full object-cover sm:h-52"
        style={{ objectPosition: art.position ?? "center" } as CSSProperties}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent"
      />
      {caption && (
        <figcaption className="absolute inset-x-0 bottom-0 px-4 pb-3 font-display text-sm text-parchment">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
