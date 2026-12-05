import { describe, expect, it } from "vitest";
import { describeSeries, parseNumericSeries, pearsonCorrelation } from "./statistics";

describe("basic statistical analysis", () => {
  it("parses Persian digits and common separators", () => {
    expect(parseNumericSeries("۱، ۲؛ ۳ ۴")).toEqual([1, 2, 3, 4]);
  });

  it("calculates descriptive statistics and sample standard deviation", () => {
    expect(describeSeries([1, 2, 3])).toEqual({
      n: 3,
      mean: 2,
      median: 2,
      min: 1,
      max: 3,
      sampleStdDev: 1,
    });
  });

  it("calculates Pearson correlation for paired observations", () => {
    expect(pearsonCorrelation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(pearsonCorrelation([1, 2, 3], [6, 4, 2])).toBeCloseTo(-1);
  });

  it("rejects mismatched and constant paired data", () => {
    expect(() => pearsonCorrelation([1, 2], [1, 2, 3])).toThrow();
    expect(() => pearsonCorrelation([2, 2, 2], [1, 2, 3])).toThrow();
  });
});
