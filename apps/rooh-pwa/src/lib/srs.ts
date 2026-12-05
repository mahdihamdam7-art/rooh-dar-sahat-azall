// SM-2 style spaced repetition. Pure functions so they are unit-testable.
export type Grade = 0 | 1 | 2 | 3; // again, hard, good, easy
export const GRADE_LABELS: Record<Grade, string> = { 0: "دوباره", 1: "سخت", 2: "خوب", 3: "آسان" };

export interface SrsState {
  ease: number;
  interval: number; // days
  reps: number;
  lapses: number;
  due: string; // ISO
}

const DAY = 86_400_000;

export function initialSrs(now: Date = new Date()): SrsState {
  return { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now.toISOString() };
}

export function review(s: SrsState, grade: Grade, now: Date = new Date()): SrsState {
  if (grade === 0) {
    return {
      ease: Math.max(1.3, s.ease - 0.2),
      interval: 0,
      reps: 0,
      lapses: s.lapses + 1,
      due: new Date(now.getTime() + 10 * 60_000).toISOString(),
    };
  }
  const reps = s.reps + 1;
  const ease = Math.max(1.3, s.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0));
  let interval: number;
  if (reps === 1) interval = grade === 3 ? 3 : 1;
  else if (reps === 2) interval = grade === 1 ? 3 : 6;
  else
    interval = Math.max(
      s.interval + 1,
      Math.round(s.interval * ease * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1)),
    );
  return {
    ease,
    interval,
    reps,
    lapses: s.lapses,
    due: new Date(now.getTime() + interval * DAY).toISOString(),
  };
}

export function isDue(s: SrsState, now: Date = new Date()): boolean {
  return new Date(s.due).getTime() <= now.getTime();
}
