import { describe, expect, it } from "vitest";
import { SYMBOL_COLORS } from "./symbol-colors";

describe("symbolic color registry", () => {
  it("contains all twelve distinct symbolic colors", () => {
    expect(SYMBOL_COLORS).toHaveLength(12);
    expect(new Set(SYMBOL_COLORS.map((color) => color.key)).size).toBe(12);
    expect(new Set(SYMBOL_COLORS.map((color) => color.hex)).size).toBe(12);
  });
});
