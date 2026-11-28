/**
 * Small date helpers. All days are local calendar days written as "YYYY-MM-DD".
 * We use local days because a streak should follow the student's own clock.
 */

export function toDayString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function today(): string {
  return toDayString(new Date());
}

/** Parses "YYYY-MM-DD" as a local date at noon (noon avoids daylight-saving edge problems). */
export function fromDayString(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1, 12, 0, 0);
}

export function addDays(day: string, count: number): string {
  const date = fromDayString(day);
  date.setDate(date.getDate() + count);
  return toDayString(date);
}

/** Whole days from `a` to `b`. Positive when b is later. */
export function daysBetween(a: string, b: string): number {
  const ms = fromDayString(b).getTime() - fromDayString(a).getTime();
  return Math.round(ms / 86_400_000);
}
