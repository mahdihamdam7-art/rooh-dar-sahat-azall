import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, normalizeSettings } from "./settings";

describe("settings normalization", () => {
  it("keeps supported preferences and clamps the font scale", () => {
    const result = normalizeSettings({
      lang: "en",
      fontScale: 3,
      bodyFont: "system",
      density: "compact",
      reduceMotion: true,
      frame: "rect",
      accent: "turquoise",
      aiConsent: true,
    });

    expect(result).toEqual({
      ...DEFAULT_SETTINGS,
      lang: "en",
      fontScale: 1.25,
      bodyFont: "system",
      density: "compact",
      reduceMotion: true,
      frame: "rect",
      accent: "turquoise",
      aiConsent: true,
    });
  });

  it("falls back safely when imported values are invalid", () => {
    const result = normalizeSettings({
      lang: "xx",
      fontScale: Number.NaN,
      frame: "unknown",
      accent: "not-a-color",
      aiConsent: "yes",
    });

    expect(result).toEqual(DEFAULT_SETTINGS);
  });
});
