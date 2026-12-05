import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { deleteMedia, getMedia, putMedia } from "@/lib/db";
import { useSettings } from "@/lib/settings";

export const WELCOME_ART_KEY = "welcome-art";
const DEFAULT_ART = "/samaa-heavenly-dance.jpg";

/** Ornate frame for the dervish/samāʿ artwork. Empty until the user uploads their own image (kept in IndexedDB). */
export function ArtFrame() {
  const [url, setUrl] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [s] = useSettings();

  async function load() {
    const m = await getMedia(WELCOME_ART_KEY).catch(() => undefined);
    setUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return m ? URL.createObjectURL(m.blob) : null;
    });
  }
  useEffect(() => {
    void load();
  }, []);

  async function onFile(f: File | undefined) {
    if (!f || !f.type.startsWith("image/")) return;
    await putMedia({ key: WELCOME_ART_KEY, blob: f, name: f.name, type: f.type });
    await load();
  }

  const shape =
    s.frame === "arch"
      ? "rounded-t-[999px] rounded-b-md"
      : s.frame === "rect"
        ? "rounded-md"
        : "rounded-none";
  return (
    <div
      className={`relative mx-auto aspect-[3/4] w-[min(72vw,300px)] ${s.frame === "none" ? "" : "p-2.5"}`}
    >
      {s.frame !== "none" && (
        <div
          className={`absolute inset-0 border border-primary/60 ${shape} shadow-[var(--frame-glow)]`}
        />
      )}
      {s.frame !== "none" && (
        <div className={`absolute inset-1.5 border border-bronze/50 ${shape}`} />
      )}
      <div className={`relative h-full w-full overflow-hidden bg-card ${shape}`}>
        <img
          src={url ?? DEFAULT_ART}
          alt="تصویر سماع؛ آغاز سفر به ژرفای درون"
          className="h-full w-full object-cover"
          fetchPriority="high"
        />
      </div>
      <button
        type="button"
        aria-label="جایگزینی تصویر خوشامدگویی"
        onClick={() => input.current?.click()}
        className="absolute bottom-3 left-3 rounded-full border border-border bg-background/90 p-2 text-muted-foreground"
      >
        <ImagePlus className="size-4" />
      </button>
      {url && (
        <button
          type="button"
          aria-label="بازگشت به تصویر اصلی"
          onClick={async () => {
            await deleteMedia(WELCOME_ART_KEY);
            await load();
          }}
          className="absolute -top-1 left-1 rounded-full border border-border bg-background/90 p-1.5 text-muted-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
    </div>
  );
}
