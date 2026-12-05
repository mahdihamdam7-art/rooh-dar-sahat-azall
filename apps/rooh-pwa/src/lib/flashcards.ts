import { initialSrs, type SrsState } from "./srs";
import { num, str, type Rec } from "./schema";

export function getSrs(r: Rec): SrsState {
  const base = initialSrs(new Date(r.createdAt));
  return {
    ease: num(r, "ease", base.ease),
    interval: num(r, "interval", 0),
    reps: num(r, "reps", 0),
    lapses: num(r, "lapses", 0),
    due: str(r, "due") || base.due,
  };
}
export function withSrs(r: Rec, s: SrsState): Rec {
  return {
    ...r,
    data: {
      ...r.data,
      ease: s.ease,
      interval: s.interval,
      reps: s.reps,
      lapses: s.lapses,
      due: s.due,
    },
  };
}
