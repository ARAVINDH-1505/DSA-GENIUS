/**
 * Finds and reads lesson and problem folders from content/lessons.
 * Used at build time by pages, the validator, and the algorithm test runner. Never runs in the browser.
 */
import fs from "node:fs";
import path from "node:path";
import { lessonSchema, problemSchema, LANGUAGE_FILES, type Language, type Lesson, type Problem, type Program } from "./lessonSchema";

export const CONTENT_DIR = path.join(process.cwd(), "content");
export const LESSONS_DIR = path.join(CONTENT_DIR, "lessons");

export type ProblemEntry = { problem: Problem; dir: string };
export type LessonEntry = { lesson: Lesson; dir: string; mdx: string; problems: ProblemEntry[] };

/** Every folder that contains a lesson.json, as [groupId, topicId, absolutePath]. */
export function listLessonDirs(): [string, string, string][] {
  if (!fs.existsSync(LESSONS_DIR)) return [];
  const out: [string, string, string][] = [];
  for (const g of fs.readdirSync(LESSONS_DIR, { withFileTypes: true })) {
    if (!g.isDirectory()) continue;
    for (const t of fs.readdirSync(path.join(LESSONS_DIR, g.name), { withFileTypes: true })) {
      const dir = path.join(LESSONS_DIR, g.name, t.name);
      if (t.isDirectory() && fs.existsSync(path.join(dir, "lesson.json"))) out.push([g.name, t.name, dir]);
    }
  }
  return out.sort((a, b) => a[2].localeCompare(b[2]));
}

/** Every problem folder inside a lesson folder. */
export function listProblemDirs(lessonDir: string): string[] {
  const pdir = path.join(lessonDir, "problems");
  if (!fs.existsSync(pdir)) return [];
  return fs
    .readdirSync(pdir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(pdir, d.name, "problem.json")))
    .map((d) => path.join(pdir, d.name))
    .sort();
}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

let cache: LessonEntry[] | null = null;

/** Loads every lesson and problem. Throws a clear error if a file is broken (the validator reports details). */
export function loadAllLessons(): LessonEntry[] {
  if (cache) return cache;
  cache = listLessonDirs().map(([, , dir]) => {
    const lesson = lessonSchema.parse(readJson(path.join(dir, "lesson.json")));
    const mdx = fs.readFileSync(path.join(dir, "lesson.mdx"), "utf8");
    const problems = listProblemDirs(dir).map((pdir) => ({
      problem: problemSchema.parse(readJson(path.join(pdir, "problem.json"))),
      dir: pdir,
    }));
    return { lesson, dir, mdx, problems };
  });
  return cache;
}

export function getLessonEntry(id: string): LessonEntry | undefined {
  return loadAllLessons().find((e) => e.lesson.id === id);
}

export function getProblemEntry(id: string): (ProblemEntry & { lessonEntry: LessonEntry }) | undefined {
  for (const e of loadAllLessons()) {
    const p = e.problems.find((x) => x.problem.id === id);
    if (p) return { ...p, lessonEntry: e };
  }
  return undefined;
}

/** Absolute paths of a program's four code files. */
export function programFiles(baseDir: string, program: Program): Record<Language, string> {
  const dir = path.join(baseDir, program.dir);
  return {
    c: path.join(dir, LANGUAGE_FILES.c),
    java: path.join(dir, LANGUAGE_FILES.java),
    python: path.join(dir, LANGUAGE_FILES.python),
    js: path.join(dir, LANGUAGE_FILES.js),
  };
}

export function programTestsFile(baseDir: string, program: Program): string {
  return path.join(baseDir, program.dir, "tests.json");
}
