import { useEffect, useState } from "react";
import { changes, getAll } from "./db";
import type { Rec, RecordKind } from "./schema";

/** Live list of records (null while loading). Reloads on any local write. */
export function useRecords(kind?: RecordKind): { list: Rec[] | null; error: string | null } {
  const [list, setList] = useState<Rec[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      getAll(kind)
        .then((r) => alive && setList(r))
        .catch(
          (e: unknown) => alive && setError(e instanceof Error ? e.message : "خطای ذخیره‌سازی"),
        );
    void load();
    changes.addEventListener("change", load);
    return () => {
      alive = false;
      changes.removeEventListener("change", load);
    };
  }, [kind]);
  return { list, error };
}
