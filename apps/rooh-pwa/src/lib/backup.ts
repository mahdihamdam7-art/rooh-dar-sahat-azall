// Versioned JSON backup format with safe validation, plus legacy hezrat-workspace-v1 import.
import { z } from "zod";
import { loadSettings, normalizeSettings, type Settings } from "./settings";
import {
  EPISTEMIC_LABELS,
  NEEDS_VERIFICATION,
  RECORD_KINDS,
  SCHEMA_VERSION,
  makeRecord,
  type Rec,
} from "./schema";

export const BACKUP_FORMAT = "heyrat-rooh-backup";

export interface MediaExport {
  key: string;
  name: string;
  type: string;
  dataUrl: string;
}
export interface Backup {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  exportedAt: string;
  records: Rec[];
  media: MediaExport[];
  settings: Settings;
}

const recSchema = z.object({
  id: z.string().min(1).max(200),
  kind: z.enum(RECORD_KINDS),
  title: z.string().max(2000),
  body: z.string().max(5_000_000),
  tags: z.array(z.string().max(200)).max(100),
  labels: z.array(z.enum(EPISTEMIC_LABELS)).max(20),
  archived: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  data: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
});
const mediaSchema = z.object({
  key: z.string().min(1).max(200),
  name: z.string().max(500),
  type: z.string().max(200),
  dataUrl: z.string().startsWith("data:"),
});
const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  schemaVersion: z.number().int().min(1),
  exportedAt: z.string(),
  records: z.array(z.unknown()),
  media: z.array(z.unknown()).default([]),
  settings: z.unknown().optional(),
});

export function buildBackup(
  records: Rec[],
  media: MediaExport[],
  settings: Settings = loadSettings(),
  now = new Date(),
): Backup {
  return {
    format: BACKUP_FORMAT,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    records,
    media,
    settings: normalizeSettings(settings),
  };
}

/** Upgrades a record from an older schema version. v1 is current. */
export function migrateRecord(raw: unknown, _fromVersion: number): unknown {
  return raw;
}

export interface ParseResult {
  records: Rec[];
  media: MediaExport[];
  skipped: number;
  legacy: boolean;
  settings: Settings | null;
}

export function parseBackup(input: unknown): ParseResult {
  const legacy = parseLegacy(input);
  if (legacy) return legacy;
  const parsed = backupSchema.safeParse(input);
  if (!parsed.success) throw new Error("فایل پشتیبان معتبر نیست یا قالب آن شناخته نشد.");
  if (parsed.data.schemaVersion > SCHEMA_VERSION)
    throw new Error("این پشتیبان از نسخهٔ جدیدتری از برنامه است.");
  let skipped = 0;
  const records: Rec[] = [];
  for (const raw of parsed.data.records) {
    const r = recSchema.safeParse(migrateRecord(raw, parsed.data.schemaVersion));
    if (r.success) records.push(r.data as Rec);
    else skipped++;
  }
  const media: MediaExport[] = [];
  for (const raw of parsed.data.media) {
    const m = mediaSchema.safeParse(raw);
    if (m.success) media.push(m.data);
    else skipped++;
  }
  return {
    records,
    media,
    skipped,
    legacy: false,
    settings: parsed.data.settings === undefined ? null : normalizeSettings(parsed.data.settings),
  };
}

/** Legacy hezrat-workspace-v1: any arrays of objects become journal notes marked for verification. */
function parseLegacy(input: unknown): ParseResult | null {
  if (!input || typeof input !== "object") return null;
  const obj = input as Record<string, unknown>;
  const root =
    obj["format"] === "hezrat-workspace-v1" || obj["version"] === "hezrat-workspace-v1"
      ? obj
      : obj["hezrat-workspace-v1"] && typeof obj["hezrat-workspace-v1"] === "object"
        ? (obj["hezrat-workspace-v1"] as Record<string, unknown>)
        : null;
  if (!root) return null;
  const records: Rec[] = [];
  let skipped = 0;
  for (const [section, value] of Object.entries(root)) {
    if (!Array.isArray(value)) continue;
    for (const item of value) {
      if (!item || typeof item !== "object") {
        skipped++;
        continue;
      }
      const it = item as Record<string, unknown>;
      const pick = (...keys: string[]) => {
        for (const k of keys)
          if (typeof it[k] === "string") return (it[k] as string).slice(0, 100_000);
        return "";
      };
      const title = pick("title", "name", "subject") || `مورد واردشده از ${section}`;
      const body = pick("content", "text", "body", "note", "description");
      records.push(
        makeRecord("journal", {
          title: title.slice(0, 2000),
          body,
          tags: ["واردشده", section.slice(0, 100)],
          labels: [NEEDS_VERIFICATION],
          data: { type: "یادداشت آزاد" },
        }),
      );
    }
  }
  return { records, media: [], skipped, legacy: true, settings: null };
}
