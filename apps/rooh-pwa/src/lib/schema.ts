// Data model for the local-first workspace. Bump SCHEMA_VERSION and extend migrateRecord on shape changes.
export const SCHEMA_VERSION = 1;

export const EPISTEMIC_LABELS = [
  "یافتهٔ تجربی",
  "نظریهٔ علمی",
  "فرضیه",
  "مدل نظری",
  "تفسیر فلسفی",
  "تفسیر عرفانی/دینی",
  "دیدگاه تاریخی",
  "تأمل شخصی",
  "ایدهٔ خام",
  "نیازمند راستی‌آزمایی",
  "تولیدشده با هوش مصنوعی",
] as const;
export type EpistemicLabel = (typeof EPISTEMIC_LABELS)[number];
export const NEEDS_VERIFICATION: EpistemicLabel = "نیازمند راستی‌آزمایی";

export const RECORD_KINDS = [
  "semester",
  "course",
  "assignment",
  "source",
  "study",
  "flashcard",
  "entry",
  "reference",
  "project",
  "journal",
  "chat",
  "case",
  "attempt",
  "node",
  "link",
  "vocab",
  "langlog",
  "task",
  "color",
] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

export type FieldValue = string | number | boolean | null;

export interface Rec {
  id: string;
  kind: RecordKind;
  title: string;
  body: string;
  tags: string[];
  labels: EpistemicLabel[];
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  data: Record<string, FieldValue>;
}

export function str(r: Rec, key: string): string {
  const v = r.data[key];
  return v === null || v === undefined ? "" : String(v);
}
export function num(r: Rec, key: string, fallback = 0): number {
  const v = r.data[key];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function makeRecord(kind: RecordKind, partial: Partial<Omit<Rec, "kind">> = {}): Rec {
  const now = new Date().toISOString();
  return {
    id: partial.id ?? newId(),
    kind,
    title: partial.title ?? "",
    body: partial.body ?? "",
    tags: partial.tags ?? [],
    labels: partial.labels ?? [],
    archived: partial.archived ?? false,
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
    data: partial.data ?? {},
  };
}

/** Normalises Persian/Arabic letter variants and case for search. */
export function normalizeText(s: string): string {
  return s
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u200c/g, " ")
    .toLowerCase()
    .trim();
}

export function matchesQuery(r: Rec, q: string): boolean {
  const n = normalizeText(q);
  if (!n) return true;
  const hay = normalizeText(
    [
      r.title,
      r.body,
      r.tags.join(" "),
      r.labels.join(" "),
      ...Object.values(r.data).map((v) => String(v ?? "")),
    ].join(" "),
  );
  return n.split(/\s+/).every((w) => hay.includes(w));
}
