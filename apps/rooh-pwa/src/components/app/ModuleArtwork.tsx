const ART: Record<string, { src: string; alt: string }> = {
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
    <figure className="relative mb-6 overflow-hidden rounded-xl border border-primary/40 bg-[#100d0b] shadow-[var(--frame-glow)]">
      <div className="flex min-h-40 items-center justify-center px-2 py-2 sm:min-h-52">
        <img src={art.src} alt={art.alt} loading="lazy" decoding="async" className="block h-auto max-h-64 w-full object-contain" />
      </div>
      {caption && <figcaption className="border-t border-primary/25 bg-black/50 px-4 py-2.5 text-center font-display text-sm text-parchment">{caption}</figcaption>}
    </figure>
  );
}
