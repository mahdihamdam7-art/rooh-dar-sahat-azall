import { describe, expect, it } from "vitest";
import { buildBackup, parseBackup } from "./backup";
import { makeRecord } from "./schema";
import { DEFAULT_SETTINGS } from "./settings";

describe("workspace backups", () => {
  it("round-trips records and display preferences", () => {
    const record = makeRecord("journal", {
      title: "یادداشت آزمایشی",
      body: "متن",
      data: { type: "تأمل" },
    });
    const settings = { ...DEFAULT_SETTINGS, lang: "en" as const, accent: "turquoise" };
    const parsed = parseBackup(buildBackup([record], [], settings));

    expect(parsed.records).toEqual([record]);
    expect(parsed.settings?.lang).toBe("en");
    expect(parsed.settings?.accent).toBe("turquoise");
    expect(parsed.skipped).toBe(0);
  });

  it("accepts older backups that do not contain settings", () => {
    const record = makeRecord("journal", { title: "نسخهٔ قدیمی" });
    const parsed = parseBackup({
      format: "heyrat-rooh-backup",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      records: [record],
      media: [],
    });

    expect(parsed.records).toEqual([record]);
    expect(parsed.settings).toBeNull();
  });
});
