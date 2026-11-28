/**
 * The shape of everything the site saves in the browser.
 * All saved data lives under one localStorage key, with a version number.
 * When the shape changes, we raise the version and add a migration in store.ts.
 */
import { z } from "zod";

export const STORAGE_KEY = "dsa-genius:v1";
export const BACKUP_KEY = "dsa-genius:broken-backup";
export const CURRENT_VERSION = 1;

/** A local calendar day written as "YYYY-MM-DD". */
const daySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const settingsSchema = z.object({
  theme: z.enum(["system", "light", "dark"]).default("system"),
  use3D: z.enum(["auto", "on", "off"]).default("auto"),
  motion: z.enum(["system", "full", "reduced"]).default("system"),
  speed: z.number().min(0.25).max(4).default(1),
  codeLanguage: z.enum(["c", "java", "python"]).default("python"),
  /** "auto" uses the full editor on computers and a simple text box on touch screens. */
  editor: z.enum(["auto", "full", "simple"]).default("auto"),
  /**
   * Optional code-run server for C and Java (Judge0). Off by default.
   * authHeader/authValue hold an optional key header, for servers that need one.
   */
  judge0: z
    .object({
      enabled: z.boolean().default(false),
      url: z.string().default(""),
      authHeader: z.string().default(""),
      authValue: z.string().default(""),
    })
    .default({ enabled: false, url: "", authHeader: "", authValue: "" }),
});
export type Settings = z.infer<typeof settingsSchema>;

export const lessonProgressSchema = z.object({
  status: z.enum(["not-started", "reading", "done"]),
  quizBest: z.number().min(0).max(100).optional(),
  updatedAt: z.string(),
});

export const problemProgressSchema = z.object({
  status: z.enum(["tried", "solved"]),
  hintsUsed: z.number().int().min(0).max(3),
  attempts: z.number().int().min(0),
});

export const mistakeSchema = z.object({
  id: z.string(),
  source: z.string(), // for example "quiz:kadane"
  question: z.string(),
  yourAnswer: z.string(),
  correct: z.string(),
  savedAt: z.string(),
  nextReview: daySchema,
  box: z.number().int().min(1).max(5),
});
export type Mistake = z.infer<typeof mistakeSchema>;

export const savedDataSchema = z.object({
  version: z.literal(CURRENT_VERSION),
  progress: z.record(z.string(), lessonProgressSchema).default({}),
  problems: z.record(z.string(), problemProgressSchema).default({}),
  streak: z
    .object({ current: z.number().int().min(0), longest: z.number().int().min(0), lastActiveDay: daySchema.nullable() })
    .default({ current: 0, longest: 0, lastActiveDay: null }),
  activityDays: z.array(daySchema).default([]),
  notes: z.record(z.string(), z.string()).default({}),
  bookmarks: z.array(z.object({ id: z.string(), title: z.string(), href: z.string(), savedAt: z.string() })).default([]),
  mistakes: z.array(mistakeSchema).default([]),
  revision: z.record(z.string(), z.object({ box: z.number().int().min(1).max(5), nextReview: daySchema })).default({}),
  badges: z.array(z.object({ id: z.string(), earnedAt: z.string() })).default([]),
  /** The student's own code in the editor, by "<problem or page id>:<language>". */
  code: z.record(z.string(), z.string()).default({}),
  roadmap: z
    .object({
      activePlan: z.enum(["60", "90", "180"]).default("90"),
      doneDays: z.record(z.string(), z.array(z.number().int().positive())).default({}),
    })
    .default({ activePlan: "90", doneDays: {} }),
  settings: settingsSchema.default(settingsSchema.parse({})),
});
export type SavedData = z.infer<typeof savedDataSchema>;

/** A fresh, empty data object. */
export function defaultData(): SavedData {
  return savedDataSchema.parse({ version: CURRENT_VERSION });
}
