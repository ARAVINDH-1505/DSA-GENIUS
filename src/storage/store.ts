/**
 * Safe reading and writing of saved data.
 *
 * Everything here is a plain function with no React, so it is easy to test.
 * The storage object is passed in. In the browser it is window.localStorage.
 * In tests it is a small in-memory object.
 */
import { addDays, daysBetween } from "@/lib/dates";
import {
  BACKUP_KEY,
  CURRENT_VERSION,
  STORAGE_KEY,
  defaultData,
  savedDataSchema,
  type SavedData,
  type Settings,
} from "./schema";

/** The small part of the Storage API that we use. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Keep the activity list from growing forever. About three years of days is enough for the calendar. */
export const MAX_ACTIVITY_DAYS = 1100;

/**
 * Migrations turn old saved data into the current shape.
 * Key = the version we migrate FROM. Add a new entry each time CURRENT_VERSION goes up.
 */
const migrations: Record<number, (old: Record<string, unknown>) => Record<string, unknown>> = {};

export function migrate(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) return raw;
  let data = raw as Record<string, unknown>;
  let version = typeof data.version === "number" ? data.version : 0;
  while (version < CURRENT_VERSION) {
    const step = migrations[version];
    if (!step) break; // No path forward. Schema check below will fail and we start fresh safely.
    data = step(data);
    version = typeof data.version === "number" ? data.version : version + 1;
  }
  return data;
}

export type LoadResult = { data: SavedData; recovered: boolean };

/**
 * Reads saved data. If it is missing, returns empty data.
 * If it is broken, keeps a copy under BACKUP_KEY and returns empty data, so the site never crashes.
 */
export function loadData(storage: StorageLike): LoadResult {
  let text: string | null = null;
  try {
    text = storage.getItem(STORAGE_KEY);
  } catch {
    return { data: defaultData(), recovered: false };
  }
  if (text === null) return { data: defaultData(), recovered: false };

  try {
    const parsed = savedDataSchema.safeParse(migrate(JSON.parse(text)));
    if (parsed.success) return { data: parsed.data, recovered: false };
  } catch {
    // JSON.parse failed. Fall through to recovery.
  }
  try {
    storage.setItem(BACKUP_KEY, text);
  } catch {
    // Storage may be full. We still start fresh.
  }
  return { data: defaultData(), recovered: true };
}

/** Writes data. Returns false if the browser refused (for example, storage is full or blocked). */
export function saveData(storage: StorageLike, data: SavedData): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// ---------- Export and import ----------

/** Makes a backup file. A code-run server key is left out, so a shared backup never leaks it. */
export function exportData(data: SavedData, now: Date = new Date()): string {
  const safe: SavedData = { ...data, settings: { ...data.settings, judge0: { ...data.settings.judge0, authValue: "" } } };
  return JSON.stringify({ app: "dsa-genius", exportedAt: now.toISOString(), data: safe }, null, 2);
}

export type ImportResult = { ok: true; data: SavedData } | { ok: false; error: string };

export function importData(text: string): ImportResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "This file is not valid JSON." };
  }
  const wrapper = json as { app?: unknown; data?: unknown };
  if (typeof wrapper !== "object" || wrapper === null || wrapper.app !== "dsa-genius") {
    return { ok: false, error: "This file was not exported from DSA Genius." };
  }
  const parsed = savedDataSchema.safeParse(migrate(wrapper.data));
  if (!parsed.success) {
    return { ok: false, error: "The file is from DSA Genius, but some data inside it is damaged." };
  }
  return { ok: true, data: parsed.data };
}

// ---------- Changes (each returns a new object and never changes the old one) ----------

/**
 * Records that the student practised on `day`.
 * Same day again: nothing changes. Next day: the streak grows. A gap: the streak starts again at 1.
 */
export function recordActivity(data: SavedData, day: string): SavedData {
  const { streak } = data;
  if (streak.lastActiveDay === day) return data;

  let current = 1;
  if (streak.lastActiveDay !== null) {
    const gap = daysBetween(streak.lastActiveDay, day);
    if (gap < 0) return data; // The clock went back. Do not break the streak.
    current = gap === 1 ? streak.current + 1 : 1;
  }
  const activityDays = [...data.activityDays.filter((d) => d !== day), day].sort().slice(-MAX_ACTIVITY_DAYS);
  return {
    ...data,
    streak: { current, longest: Math.max(streak.longest, current), lastActiveDay: day },
    activityDays,
  };
}

/** The streak to show today. If the last active day was before yesterday, the streak is over. */
export function visibleStreak(data: SavedData, day: string): number {
  const last = data.streak.lastActiveDay;
  if (last === null) return 0;
  const gap = daysBetween(last, day);
  return gap === 0 || gap === 1 ? data.streak.current : 0;
}

export function setLessonStatus(
  data: SavedData,
  lessonId: string,
  status: "not-started" | "reading" | "done",
  now: Date = new Date(),
): SavedData {
  const old = data.progress[lessonId];
  return {
    ...data,
    progress: { ...data.progress, [lessonId]: { ...old, status, updatedAt: now.toISOString() } },
  };
}

export function toggleBookmark(
  data: SavedData,
  item: { id: string; title: string; href: string },
  now: Date = new Date(),
): SavedData {
  const exists = data.bookmarks.some((b) => b.id === item.id);
  const bookmarks = exists
    ? data.bookmarks.filter((b) => b.id !== item.id)
    : [...data.bookmarks, { ...item, savedAt: now.toISOString() }];
  return { ...data, bookmarks };
}

export const MAX_NOTE_LENGTH = 20_000;

export function setNote(data: SavedData, pageId: string, text: string): SavedData {
  const notes = { ...data.notes };
  const clean = text.slice(0, MAX_NOTE_LENGTH);
  if (clean.trim() === "") delete notes[pageId];
  else notes[pageId] = clean;
  return { ...data, notes };
}

export function toggleRoadmapDay(data: SavedData, planId: "60" | "90" | "180", day: number): SavedData {
  const done = new Set(data.roadmap.doneDays[planId] ?? []);
  if (done.has(day)) done.delete(day);
  else done.add(day);
  return {
    ...data,
    roadmap: {
      ...data.roadmap,
      doneDays: { ...data.roadmap.doneDays, [planId]: [...done].sort((a, b) => a - b) },
    },
  };
}

export function setActivePlan(data: SavedData, planId: "60" | "90" | "180"): SavedData {
  return { ...data, roadmap: { ...data.roadmap, activePlan: planId } };
}

export function updateSettings(data: SavedData, patch: Partial<Settings>): SavedData {
  return { ...data, settings: { ...data.settings, ...patch } };
}

// ---------- Spaced revision boxes (used from Stage 3 onward) ----------

/** Days to wait before the next review, for boxes 1 to 5. */
export const REVIEW_GAPS = [1, 3, 7, 14, 30] as const;

/** Correct answer: move up one box. Wrong answer: go back to box 1. */
export function nextBox(box: number, correct: boolean): number {
  return correct ? Math.min(5, box + 1) : 1;
}

export function nextReviewDay(day: string, box: number): string {
  const gap = REVIEW_GAPS[Math.min(5, Math.max(1, box)) - 1]!;
  return addDays(day, gap);
}

// ---------- Quizzes, mistakes, and problems (Stage 3) ----------

/** Saves the best quiz score (0 to 100) for a lesson. A lower score never replaces a higher one. */
export function recordQuizScore(data: SavedData, lessonId: string, percent: number, now: Date = new Date()): SavedData {
  const old = data.progress[lessonId];
  const best = Math.max(old?.quizBest ?? 0, Math.round(Math.min(100, Math.max(0, percent))));
  return {
    ...data,
    progress: {
      ...data.progress,
      [lessonId]: { status: old?.status ?? "reading", ...old, quizBest: best, updatedAt: now.toISOString() },
    },
  };
}

/**
 * Saves a wrong answer in the mistake notebook. It comes back for review tomorrow (box 1).
 * If the same question is already saved, it moves back to box 1 with the new answer.
 */
export function saveMistake(
  data: SavedData,
  m: { id: string; source: string; question: string; yourAnswer: string; correct: string },
  day: string,
  now: Date = new Date(),
): SavedData {
  const entry = { ...m, savedAt: now.toISOString(), box: 1, nextReview: nextReviewDay(day, 1) };
  const others = data.mistakes.filter((x) => x.id !== m.id);
  return { ...data, mistakes: [...others, entry] };
}

/** Records progress on a practice problem. Hints used only go up; "solved" is never downgraded to "tried". */
export function updateProblem(
  data: SavedData,
  problemId: string,
  change: { hintsUsed?: number; status?: "tried" | "solved"; attempt?: boolean },
): SavedData {
  const old = data.problems[problemId] ?? { status: "tried" as const, hintsUsed: 0, attempts: 0 };
  const status = old.status === "solved" ? "solved" : (change.status ?? old.status);
  return {
    ...data,
    problems: {
      ...data.problems,
      [problemId]: {
        status,
        hintsUsed: Math.min(3, Math.max(old.hintsUsed, change.hintsUsed ?? 0)),
        attempts: old.attempts + (change.attempt ? 1 : 0),
      },
    },
  };
}

// ---------- The student's code (Stage 4) ----------

export const MAX_CODE_LENGTH = 50_000;

/** Saves the student's code for one problem (or page) and language. Empty code removes the entry. */
export function setCode(data: SavedData, key: string, text: string): SavedData {
  const code = { ...data.code };
  if (text.trim() === "") delete code[key];
  else code[key] = text.slice(0, MAX_CODE_LENGTH);
  return { ...data, code };
}
