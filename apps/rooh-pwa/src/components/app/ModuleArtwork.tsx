import type { CSSProperties } from "react";

const ART: Record<string, { src: string; alt: string; position?: string }> = {
  cosmic: { src: `${import.meta.env.BASE_URL}cosmic-seeker.jpg`, alt: "جوینده‌ای در گسترهٔ کیهانی" },
  solitude: { src: `${import.meta.env.BASE_URL}veiled-solitude.jpg`, alt: "خلوت و تنهایی" },
  shadows: { src: `${import.meta.env.BASE_URL}meeting-of-shadows.jpg`, alt: "دیدار دو سایه" },
  galaxy: { src: `${import.meta.env.BASE_URL}galaxy-within.jpg`, alt: "کهکشان درون" },
  pilgrim: { src: `${import.meta.env.BASE_URL}pilgrim-before-the-unknown.jpg`, alt: "زائر پیش ناشناخته" },
  piano: { src: `${import.meta.env.BASE_URL}piano-in-the-mist.jpg`, alt: "پیانو در مه" },
  earth: { src: `${import.meta.env.BASE_URL}earth-and-human-burden.jpg`, alt: "زمین و بار انسان" },
  duality: { src: `${import.meta.env.BASE_URL}dual-nature.jpg`, alt: "دوگانگی انسان" },
  life: { src: `${import.meta.env.BASE_URL}life-and-death.jpg`, alt: "زندگی و مرگ" },
};

export function ModuleArtwork({ name, caption }: { name: keyof typeof ART; caption?: string }) {
  const art = ART[name];
  return (
    <figure className="relative mb-6 overflow-hidden rounded-xl border border-primary/25 bg-card shadow-[var(--frame-glow)]">
      <img src={art.src} alt={art.alt} loading="lazy" decoding="async" className="h-40 w-full object-cover sm:h-52" style={{ objectPosition: art.position ?? "center" } as CSSProperties} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
      {caption && <figcaption className="absolute inset-x-0 bottom-0 px-4 pb-3 font-display text-sm text-parchment">{caption}</figcaption>}
    </figure>
  );
}
