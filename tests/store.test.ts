import { describe, expect, it } from "vitest";
import { BACKUP_KEY, STORAGE_KEY, defaultData } from "@/storage/schema";
import {
  MAX_NOTE_LENGTH,
  exportData,
  importData,
  loadData,
  nextBox,
  nextReviewDay,
  recordActivity,
  saveData,
  setActivePlan,
  setLessonStatus,
  setNote,
  toggleBookmark,
  toggleRoadmapDay,
  updateSettings,
  visibleStreak,
  type StorageLike,
} from "@/storage/store";

/** A tiny in-memory stand-in for window.localStorage. */
function memoryStorage(initial: Record<string, string> = {}): StorageLike & { map: Map<string, string> } {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

describe("loadData and saveData", () => {
  it("returns empty data when nothing is saved", () => {
    const r = loadData(memoryStorage());
    expect(r.recovered).toBe(false);
    expect(r.data).toEqual(defaultData());
  });

  it("saves and loads the same data", () => {
    const s = memoryStorage();
    const data = setNote(defaultData(), "start", "hello");
    expect(saveData(s, data)).toBe(true);
    expect(loadData(s).data.notes.start).toBe("hello");
  });

  it("keeps a backup and starts fresh when saved text is not JSON", () => {
    const s = memoryStorage({ [STORAGE_KEY]: "{not json" });
    const r = loadData(s);
    expect(r.recovered).toBe(true);
    expect(r.data).toEqual(defaultData());
    expect(s.map.get(BACKUP_KEY)).toBe("{not json");
  });

  it("keeps a backup when the shape is wrong", () => {
    const s = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, streak: "seven" }) });
    expect(loadData(s).recovered).toBe(true);
  });

  it("fills missing fields with defaults", () => {
    const s = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, notes: { a: "b" } }) });
    const r = loadData(s);
    expect(r.recovered).toBe(false);
    expect(r.data.notes.a).toBe("b");
    expect(r.data.settings.theme).toBe("system");
  });

  it("returns false when the browser refuses to save", () => {
    const s: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {},
    };
    expect(saveData(s, defaultData())).toBe(false);
  });
});

describe("streaks", () => {
  it("starts at 1 on the first day", () => {
    const d = recordActivity(defaultData(), "2026-01-10");
    expect(d.streak).toEqual({ current: 1, longest: 1, lastActiveDay: "2026-01-10" });
  });

  it("does not change on the same day", () => {
    const a = recordActivity(defaultData(), "2026-01-10");
    expect(recordActivity(a, "2026-01-10")).toBe(a);
  });

  it("grows on the next day, including across a month end", () => {
    let d = recordActivity(defaultData(), "2026-01-31");
    d = recordActivity(d, "2026-02-01");
    d = recordActivity(d, "2026-02-02");
    expect(d.streak.current).toBe(3);
    expect(d.streak.longest).toBe(3);
  });

  it("starts again after a gap but keeps the longest", () => {
    let d = recordActivity(defaultData(), "2026-01-01");
    d = recordActivity(d, "2026-01-02");
    d = recordActivity(d, "2026-01-05");
    expect(d.streak.current).toBe(1);
    expect(d.streak.longest).toBe(2);
    expect(d.activityDays).toEqual(["2026-01-01", "2026-01-02", "2026-01-05"]);
  });

  it("ignores a clock that goes back", () => {
    const d = recordActivity(defaultData(), "2026-01-10");
    expect(recordActivity(d, "2026-01-09")).toBe(d);
  });

  it("shows 0 when the last active day was before yesterday", () => {
    const d = recordActivity(defaultData(), "2026-01-10");
    expect(visibleStreak(d, "2026-01-10")).toBe(1);
    expect(visibleStreak(d, "2026-01-11")).toBe(1);
    expect(visibleStreak(d, "2026-01-12")).toBe(0);
    expect(visibleStreak(defaultData(), "2026-01-12")).toBe(0);
  });
});

describe("changes", () => {
  it("toggles a bookmark on and off", () => {
    const item = { id: "kadane", title: "Kadane", href: "/learn/x" };
    const on = toggleBookmark(defaultData(), item);
    expect(on.bookmarks.map((b) => b.id)).toEqual(["kadane"]);
    expect(toggleBookmark(on, item).bookmarks).toEqual([]);
  });

  it("removes an empty note and cuts a very long note", () => {
    const d = setNote(defaultData(), "p", "x");
    expect(setNote(d, "p", "   ").notes.p).toBeUndefined();
    expect(setNote(d, "p", "a".repeat(MAX_NOTE_LENGTH + 10)).notes.p?.length).toBe(MAX_NOTE_LENGTH);
  });

  it("ticks and unticks roadmap days, kept sorted", () => {
    let d = toggleRoadmapDay(defaultData(), "90", 5);
    d = toggleRoadmapDay(d, "90", 2);
    expect(d.roadmap.doneDays["90"]).toEqual([2, 5]);
    d = toggleRoadmapDay(d, "90", 5);
    expect(d.roadmap.doneDays["90"]).toEqual([2]);
    expect(setActivePlan(d, "60").roadmap.activePlan).toBe("60");
  });

  it("sets lesson status and settings without changing the old object", () => {
    const base = defaultData();
    const d = setLessonStatus(base, "kadane", "done", new Date("2026-01-01T00:00:00Z"));
    expect(d.progress.kadane?.status).toBe("done");
    expect(base.progress.kadane).toBeUndefined();
    expect(updateSettings(d, { theme: "dark" }).settings.theme).toBe("dark");
  });
});

describe("export and import", () => {
  it("round-trips data", () => {
    const d = setNote(recordActivity(defaultData(), "2026-03-01"), "a", "note");
    const r = importData(exportData(d));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toEqual(d);
  });

  it("rejects text that is not JSON", () => {
    expect(importData("hello").ok).toBe(false);
  });

  it("rejects JSON from another app", () => {
    expect(importData(JSON.stringify({ app: "other", data: {} })).ok).toBe(false);
  });

  it("rejects damaged data", () => {
    expect(importData(JSON.stringify({ app: "dsa-genius", data: { version: 1, bookmarks: 5 } })).ok).toBe(false);
  });
});

describe("revision boxes", () => {
  it("moves up when correct and back to 1 when wrong", () => {
    expect(nextBox(1, true)).toBe(2);
    expect(nextBox(5, true)).toBe(5);
    expect(nextBox(4, false)).toBe(1);
  });

  it("schedules the next review after the right gap", () => {
    expect(nextReviewDay("2026-01-01", 1)).toBe("2026-01-02");
    expect(nextReviewDay("2026-01-01", 3)).toBe("2026-01-08");
    expect(nextReviewDay("2026-01-01", 5)).toBe("2026-01-31");
  });
});

describe("quizzes, mistakes, and problems", () => {
  it("keeps the best quiz score", async () => {
    const { recordQuizScore } = await import("@/storage/store");
    let d = recordQuizScore(defaultData(), "kadane", 50);
    d = recordQuizScore(d, "kadane", 30);
    expect(d.progress.kadane?.quizBest).toBe(50);
    expect(d.progress.kadane?.status).toBe("reading");
    d = recordQuizScore(setLessonStatus(d, "kadane", "done"), "kadane", 100);
    expect(d.progress.kadane?.quizBest).toBe(100);
    expect(d.progress.kadane?.status).toBe("done");
  });

  it("saves a mistake for review tomorrow and replaces the same question", async () => {
    const { saveMistake } = await import("@/storage/store");
    const m = { id: "quiz:kadane:1", source: "quiz:kadane", question: "Q", yourAnswer: "A", correct: "B" };
    let d = saveMistake(defaultData(), m, "2026-03-10");
    expect(d.mistakes).toHaveLength(1);
    expect(d.mistakes[0]).toMatchObject({ box: 1, nextReview: "2026-03-11" });
    d = saveMistake(d, { ...m, yourAnswer: "C" }, "2026-03-12");
    expect(d.mistakes).toHaveLength(1);
    expect(d.mistakes[0]?.yourAnswer).toBe("C");
  });

  it("tracks hints and never downgrades solved", async () => {
    const { updateProblem } = await import("@/storage/store");
    let d = updateProblem(defaultData(), "p", { hintsUsed: 2 });
    d = updateProblem(d, "p", { hintsUsed: 1 });
    expect(d.problems.p?.hintsUsed).toBe(2);
    d = updateProblem(d, "p", { status: "solved", attempt: true });
    d = updateProblem(d, "p", { status: "tried" });
    expect(d.problems.p).toEqual({ status: "solved", hintsUsed: 2, attempts: 1 });
  });
});

describe("student code and backups", () => {
  it("saves, caps, and removes code", async () => {
    const { setCode, MAX_CODE_LENGTH } = await import("@/storage/store");
    let d = setCode(defaultData(), "p:python", "print(1)");
    expect(d.code["p:python"]).toBe("print(1)");
    d = setCode(d, "p:python", "x".repeat(MAX_CODE_LENGTH + 5));
    expect(d.code["p:python"]?.length).toBe(MAX_CODE_LENGTH);
    expect(setCode(d, "p:python", "  ").code["p:python"]).toBeUndefined();
  });

  it("leaves the code-run server key out of backup files", () => {
    const d = updateSettings(defaultData(), {
      judge0: { enabled: true, url: "https://example.test", authHeader: "X-Auth-Token", authValue: "secret" },
    });
    const text = exportData(d);
    expect(text).not.toContain("secret");
    const back = importData(text);
    expect(back.ok && back.data.settings.judge0.url).toBe("https://example.test");
  });
});
