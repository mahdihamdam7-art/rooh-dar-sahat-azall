const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function parseNumericSeries(input: string): number[] {
  const normalized = input
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
  const tokens = normalized.trim().split(/[\s,،;؛]+/).filter(Boolean);
  if (!tokens.length) throw new Error("حداقل یک عدد وارد کن.");
  const values = tokens.map(Number);
  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error("همهٔ ورودی‌ها باید عدد معتبر باشند؛ اعشار را با نقطه بنویس.");
  }
  return values;
}

export interface DescriptiveStats {
  n: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  sampleStdDev: number | null;
}

export function describeSeries(values: number[]): DescriptiveStats {
  if (!values.length || values.some((value) => !Number.isFinite(value))) {
    throw new Error("دادهٔ عددی معتبر برای تحلیل وجود ندارد.");
  }
  const sorted = [...values].sort((a, b) => a - b);
  const n = values.length;
  const mean = values.reduce((sum, value) => sum + value, 0) / n;
  const middle = Math.floor(n / 2);
  const median =
    n % 2 === 0
      ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2
      : (sorted[middle] ?? 0);
  const sampleVariance =
    n > 1
      ? values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1)
      : null;
  return {
    n,
    mean,
    median,
    min: sorted[0] ?? 0,
    max: sorted[n - 1] ?? 0,
    sampleStdDev: sampleVariance === null ? null : Math.sqrt(sampleVariance),
  };
}

export function pearsonCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length < 3) {
    throw new Error("برای همبستگی، دو مجموعهٔ هم‌اندازه با دست‌کم سه جفت عدد لازم است.");
  }
  if ([...x, ...y].some((value) => !Number.isFinite(value))) {
    throw new Error("همهٔ داده‌ها باید عدد معتبر باشند.");
  }
  const meanX = x.reduce((sum, value) => sum + value, 0) / x.length;
  const meanY = y.reduce((sum, value) => sum + value, 0) / y.length;
  const numerator = x.reduce(
    (sum, value, index) => sum + (value - meanX) * ((y[index] ?? 0) - meanY),
    0,
  );
  const sumSquaresX = x.reduce((sum, value) => sum + (value - meanX) ** 2, 0);
  const sumSquaresY = y.reduce((sum, value) => sum + (value - meanY) ** 2, 0);
  const denominator = Math.sqrt(sumSquaresX * sumSquaresY);
  if (denominator === 0) throw new Error("همبستگی برای مجموعهٔ ثابت قابل محاسبه نیست.");
  return numerator / denominator;
}
