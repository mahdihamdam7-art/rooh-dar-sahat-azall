export type Poem = { poet: "مولانا" | "صائب تبریزی" | "خیام"; verse: string };

export const POEMS: Poem[] = [
  { poet: "مولانا", verse: "هر کسی کو دور ماند از اصل خویش / باز جوید روزگار وصل خویش" },
  { poet: "مولانا", verse: "از محبت تلخ‌ها شیرین شود / از محبت مس‌ها زرین شود" },
  { poet: "صائب تبریزی", verse: "اظهار عجز پیش ستم‌پیشه ز ابلهی‌ست / اشک کباب موجب طغیان آتش است" },
  { poet: "خیام", verse: "چون عهده نمی‌شود کسی فردا را / حالی خوش دار این دلِ پر سودا را" },
];

/** Each section gets one fixed selection, never the entire poetry collection. */
export const POEM_BY_SECTION: Record<string, number> = {
  welcome: 0, "/": 0, "/university": 1, "/classroom": 2, "/encyclopedia": 0,
  "/library": 3, "/research": 2, "/analysis": 1, "/journal": 3, "/circle": 0,
  "/clinic": 2, "/map": 1, "/languages": 3, "/calendar": 0, "/colors": 1,
  "/search": 2, "/archive": 3, "/settings": 1, "/guide": 0, "/more": 3,
};
