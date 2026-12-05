import { useMemo, useState, type ReactNode } from "react";
import { Archive, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteRecord, putRecord } from "@/lib/db";
import {
  EPISTEMIC_LABELS,
  NEEDS_VERIFICATION,
  makeRecord,
  matchesQuery,
  str,
  type EpistemicLabel,
  type FieldValue,
  type Rec,
  type RecordKind,
} from "@/lib/schema";
import { useRecords } from "@/lib/use-records";
import { Empty, Field, LabelChip, LabelPicker } from "./ui";

export interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "textarea" | "date" | "time" | "url" | "number" | "select";
  options?: string[];
  placeholder?: string;
  dir?: "ltr";
}

export interface RecordModuleProps {
  kind: RecordKind;
  titleLabel?: string;
  bodyLabel?: string;
  fields?: FieldDef[];
  filterKey?: string;
  defaults?: Record<string, FieldValue>;
  defaultLabels?: EpistemicLabel[];
  showLabels?: boolean;
  where?: (r: Rec) => boolean;
  addText?: string;
  emptyText: string;
  renderMeta?: (r: Rec) => ReactNode;
  renderActions?: (r: Rec) => ReactNode;
}

export function RecordModule(p: RecordModuleProps) {
  const { list, error } = useRecords(p.kind);
  const [q, setQ] = useState("");
  const [labelFilter, setLabelFilter] = useState("");
  const [fieldFilter, setFieldFilter] = useState("");
  const [editing, setEditing] = useState<Rec | null>(null);
  const [toDelete, setToDelete] = useState<Rec | null>(null);
  const showLabels = p.showLabels ?? true;
  const filterDef = p.fields?.find((f) => f.key === p.filterKey);

  const shown = useMemo(
    () =>
      (list ?? [])
        .filter((r) => !r.archived && (p.where ? p.where(r) : true))
        .filter((r) => matchesQuery(r, q))
        .filter((r) => !labelFilter || r.labels.includes(labelFilter as EpistemicLabel))
        .filter((r) => !fieldFilter || (p.filterKey ? str(r, p.filterKey) === fieldFilter : true)),
    [list, q, labelFilter, fieldFilter, p],
  );

  const filterOptions =
    filterDef?.options ??
    (p.filterKey
      ? [...new Set((list ?? []).map((r) => str(r, p.filterKey!)).filter(Boolean))]
      : []);

  if (error) return <Empty>ذخیره‌سازی محلی در دسترس نیست: {error}</Empty>;

  return (
    <div>
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <input
          className="input"
          placeholder="جست‌وجو در همین بخش…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="جست‌وجو در بخش"
        />
        <button
          className="btn-primary"
          onClick={() =>
            setEditing(
              makeRecord(p.kind, {
                data: { ...(p.defaults ?? {}) },
                labels: p.defaultLabels ?? [],
              }),
            )
          }
        >
          <Plus className="size-4" />
          {p.addText ?? "افزودن"}
        </button>
      </div>
      {(showLabels || p.filterKey) && (
        <div className="mb-4 flex flex-wrap gap-2">
          {p.filterKey && (
            <select
              className="input w-auto max-w-full"
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value)}
              aria-label={`فیلتر ${filterDef?.label ?? ""}`}
            >
              <option value="">همهٔ {filterDef?.label ?? "موارد"}</option>
              {filterOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          )}
          {showLabels && (
            <select
              className="input w-auto max-w-full"
              value={labelFilter}
              onChange={(e) => setLabelFilter(e.target.value)}
              aria-label="فیلتر برچسب معرفتی"
            >
              <option value="">همهٔ برچسب‌ها</option>
              {EPISTEMIC_LABELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {list === null ? (
        <p className="text-sm text-muted-foreground">در حال بارگذاری…</p>
      ) : shown.length === 0 ? (
        <Empty>
          {list.length && (q || labelFilter || fieldFilter)
            ? "موردی با این فیلتر پیدا نشد."
            : p.emptyText}
        </Empty>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id} className="card p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <div className="min-w-0">
                  <h3 className="break-words font-display text-base text-foreground">
                    {r.title || "بی‌عنوان"}
                  </h3>
                  {p.renderMeta?.(r)}
                  {p.fields && (
                    <dl className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                      {p.fields
                        .filter((f) => f.type !== "textarea" && str(r, f.key))
                        .slice(0, 4)
                        .map((f) => (
                          <div key={f.key} className="break-words">
                            <dt className="inline">{f.label}: </dt>
                            <dd className="inline" dir={f.dir}>
                              {str(r, f.key)}
                            </dd>
                          </div>
                        ))}
                    </dl>
                  )}
                </div>
                <div className="flex shrink-0 items-start gap-1">
                  <button className="icon-btn" aria-label="ویرایش" onClick={() => setEditing(r)}>
                    <Pencil className="size-4" />
                  </button>
                  <button
                    className="icon-btn"
                    aria-label="بایگانی"
                    onClick={async () => {
                      await putRecord({ ...r, archived: true });
                      toast("به آرشیو رفت");
                    }}
                  >
                    <Archive className="size-4" />
                  </button>
                  <button className="icon-btn" aria-label="حذف" onClick={() => setToDelete(r)}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              {r.body && (
                <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-7 text-foreground/85">
                  {r.body}
                </p>
              )}
              {(r.labels.length > 0 || r.tags.length > 0) && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {r.labels.map((l) => (
                    <LabelChip key={l} label={l} />
                  ))}
                  {r.tags.map((t) => (
                    <span key={t} className="text-[0.7rem] text-muted-foreground">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
              {p.renderActions?.(r)}
            </li>
          ))}
        </ul>
      )}

      {editing && <Editor rec={editing} props={p} onClose={() => setEditing(null)} />}

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف همیشگی؟</AlertDialogTitle>
            <AlertDialogDescription>
              «{toDelete?.title || "بی‌عنوان"}» برای همیشه حذف می‌شود. اگر شاید بعداً لازمش داشته
              باشید، بایگانی کنید.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (toDelete) {
                  await deleteRecord(toDelete.id);
                  toast("حذف شد");
                }
                setToDelete(null);
              }}
            >
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Editor({
  rec,
  props: p,
  onClose,
}: {
  rec: Rec;
  props: RecordModuleProps;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Rec>(rec);
  const [tags, setTags] = useState(rec.tags.join("، "));
  const setData = (k: string, v: FieldValue) =>
    setDraft((d) => ({ ...d, data: { ...d.data, [k]: v } }));
  const showLabels = p.showLabels ?? true;

  async function save() {
    if (!draft.title.trim()) {
      toast.error("عنوان لازم است");
      return;
    }
    const labels = showLabels && draft.labels.length === 0 ? [NEEDS_VERIFICATION] : draft.labels;
    await putRecord({
      ...draft,
      title: draft.title.trim(),
      labels,
      tags: tags
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean),
    });
    toast("ذخیره شد");
    onClose();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">{rec.title ? "ویرایش" : "مورد تازه"}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <Field label={p.titleLabel ?? "عنوان"}>
            <input
              className="input"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              autoFocus
            />
          </Field>
          {p.fields?.map((f) => (
            <Field key={f.key} label={f.label}>
              {f.type === "select" ? (
                <select
                  className="input"
                  value={str(draft, f.key)}
                  onChange={(e) => setData(f.key, e.target.value)}
                >
                  <option value="">—</option>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea
                  className="input min-h-24"
                  value={str(draft, f.key)}
                  onChange={(e) => setData(f.key, e.target.value)}
                  placeholder={f.placeholder}
                />
              ) : (
                <input
                  className="input"
                  dir={f.dir ?? (f.type === "url" ? "ltr" : undefined)}
                  type={f.type === "url" ? "url" : (f.type ?? "text")}
                  value={str(draft, f.key)}
                  placeholder={f.placeholder}
                  onChange={(e) =>
                    setData(
                      f.key,
                      f.type === "number"
                        ? e.target.value === ""
                          ? null
                          : Number(e.target.value)
                        : e.target.value,
                    )
                  }
                />
              )}
            </Field>
          ))}
          <Field label={p.bodyLabel ?? "یادداشت"}>
            <textarea
              className="input min-h-32"
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
            />
          </Field>
          <Field label="برچسب‌های آزاد (با ویرگول جدا کنید)">
            <input className="input" value={tags} onChange={(e) => setTags(e.target.value)} />
          </Field>
          {showLabels && (
            <div>
              <span className="mb-1 block text-xs text-muted-foreground">
                برچسب معرفتی (بدون انتخاب، «نیازمند راستی‌آزمایی» ثبت می‌شود)
              </span>
              <LabelPicker
                value={draft.labels}
                onChange={(labels) => setDraft({ ...draft, labels })}
              />
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button type="submit" className="btn-primary flex-1">
              ذخیره
            </button>
            <button type="button" className="btn-ghost" onClick={onClose}>
              انصراف
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
