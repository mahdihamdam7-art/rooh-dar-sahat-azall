import { describe, expect, it } from "vitest";
import { MODULES } from "./modules";
import { SYMBOL_COLORS } from "./symbol-colors";

describe("module navigation registry", () => {
  it("uses a distinct icon for each module", () => {
    expect(new Set(MODULES.map((module) => module.icon)).size).toBe(MODULES.length);
  });

  it("uses all twelve symbolic colors across the main modules", () => {
    const accents = new Set(MODULES.map((module) => module.accent));
    for (const color of SYMBOL_COLORS) expect(accents.has(color.hex)).toBe(true);
  });
});
