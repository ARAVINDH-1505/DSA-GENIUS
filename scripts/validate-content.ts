/**
 * Checks every content file. If anything is wrong, it prints each problem and exits with code 1,
 * so the build stops.
 *
 * Run: npm run validate
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { ZodType } from "zod";
import {
  glossaryFileSchema,
  groupsFileSchema,
  pageFrontmatterSchema,
  patternsFileSchema,
  plansFileSchema,
  siteTextSchema,
} from "../src/content/schema";
import { findManualTermIds } from "../src/lib/glossaryLink";
import { buildRoadmap, missingTopics } from "../src/lib/roadmap";
import {
  CATEGORIES,
  LANGUAGES,
  LESSON_MDX_HEADINGS,
  lessonSchema,
  problemSchema,
  testFileSchema,
  type Program,
} from "../src/content/lessonSchema";
import { listLessonDirs, listProblemDirs, programFiles, programTestsFile } from "../src/content/lessons";
import { findMarkers } from "../src/lib/algo/markers";
import { TRACERS } from "../src/visualiser/registry";
import { IO_REFERENCES, REFERENCES } from "./algo-tests/references";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");
const problems: string[] = [];

function fail(where: string, message: string) {
  problems.push(`${where}: ${message}`);
}

function readJson<T>(rel: string, schema: ZodType<T>): T | null {
  const file = path.join(CONTENT, rel);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    fail(rel, `cannot read JSON (${(e as Error).message})`);
    return null;
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) fail(rel, `${issue.path.join(".") || "(root)"}: ${issue.message}`);
    return null;
  }
  return parsed.data;
}

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const v of values) (seen.has(v) ? dup : seen).add(v);
  return [...dup];
}

// ---------- groups.json ----------
const groupsFile = readJson("groups.json", groupsFileSchema);
const groups = groupsFile?.groups ?? [];
const groupIds = new Set(groups.map((g) => g.id));
const topicIds = new Set(groups.flatMap((g) => g.topics.map((t) => t.id)));

for (const d of duplicates(groups.map((g) => g.id))) fail("groups.json", `group id "${d}" is used twice`);
for (const d of duplicates(groups.flatMap((g) => g.topics.map((t) => t.id)))) fail("groups.json", `topic id "${d}" is used twice`);
const orders = groups.map((g) => g.order).sort((a, b) => a - b);
orders.forEach((o, i) => {
  if (o !== i + 1) fail("groups.json", `group order numbers must be 1, 2, 3, … with no gaps (found ${orders.join(", ")})`);
});

// ---------- glossary.json ----------
const glossaryFile = readJson("glossary.json", glossaryFileSchema);
const terms = glossaryFile?.terms ?? [];
const termIds = new Set(terms.map((t) => t.id));

for (const d of duplicates(terms.map((t) => t.id))) fail("glossary.json", `term id "${d}" is used twice`);
for (const d of duplicates(terms.flatMap((t) => [t.term, ...t.aliases].map((f) => f.toLowerCase())))) {
  fail("glossary.json", `the word "${d}" belongs to two terms, so tooltips would be unclear`);
}
for (const t of terms) {
  for (const s of t.seeAlso) if (!termIds.has(s)) fail("glossary.json", `"${t.id}" has seeAlso "${s}", which does not exist`);
  if (t.seeAlso.includes(t.id)) fail("glossary.json", `"${t.id}" lists itself in seeAlso`);
  const words = t.short.split(/\s+/).length;
  if (words > 25) fail("glossary.json", `"${t.id}" meaning has ${words} words; keep it to 25 or fewer`);
  if (!/[.!?]$/.test(t.short)) fail("glossary.json", `"${t.id}" meaning should end with a full stop`);
}

// ---------- patterns.json ----------
const patternsFile = readJson("patterns.json", patternsFileSchema);
for (const d of duplicates((patternsFile?.patterns ?? []).map((p) => p.id))) fail("patterns.json", `pattern id "${d}" is used twice`);
for (const p of patternsFile?.patterns ?? []) {
  for (const t of p.topics) if (!topicIds.has(t)) fail("patterns.json", `"${p.id}" links to topic "${t}", which does not exist`);
}

// ---------- roadmap/plans.json ----------
const plansFile = readJson("roadmap/plans.json", plansFileSchema);
for (const plan of plansFile?.plans ?? []) {
  const where = `roadmap/plans.json (${plan.id})`;
  const sum = plan.phases.reduce((n, p) => n + p.days, 0);
  if (sum !== plan.days) fail(where, `phase days add up to ${sum}, but the plan says ${plan.days}`);
  const covered = new Set(plan.phases.flatMap((p) => p.groups));
  for (const g of plan.phases.flatMap((p) => p.groups)) if (!groupIds.has(g)) fail(where, `unknown group "${g}"`);
  for (const g of groupIds) if (!covered.has(g)) fail(where, `group "${g}" is not in any phase`);
  if (groups.length > 0 && [...covered].every((g) => groupIds.has(g))) {
    const missing = missingTopics(plan, groups);
    if (missing.length) fail(where, `these topics get no day: ${missing.join(", ")}. Add days to their phase.`);
    const days = buildRoadmap(plan, groups);
    if (days.length !== plan.days) fail(where, `built ${days.length} days, expected ${plan.days}`);
  }
}
if (plansFile) {
  for (const d of duplicates(plansFile.plans.map((p) => p.id))) fail("roadmap/plans.json", `plan id "${d}" is used twice`);
}

// ---------- site.json ----------
readJson("site.json", siteTextSchema);

// ---------- pages/*.mdx ----------
const pagesDir = path.join(CONTENT, "pages");
for (const file of fs.existsSync(pagesDir) ? fs.readdirSync(pagesDir).filter((f) => f.endsWith(".mdx")) : []) {
  const rel = `pages/${file}`;
  const source = fs.readFileSync(path.join(pagesDir, file), "utf8");
  const fm = pageFrontmatterSchema.safeParse(matter(source).data);
  if (!fm.success) fail(rel, `front matter needs "title" and "description"`);
  for (const id of findManualTermIds(source)) {
    if (!termIds.has(id)) fail(rel, `<T id="${id}"> uses a word that is not in the glossary`);
  }
}

// ---------- lessons and problems ----------
let lessonCount = 0;
let problemCount = 0;
const topicGroup = new Map(groups.flatMap((g) => g.topics.map((t) => [t.id, g.id] as const)));

/** Checks one program: four code files, tests.json with all six categories, and a reference answer. */
function checkProgram(where: string, baseDir: string, program: Program) {
  const files = programFiles(baseDir, program);
  for (const lang of LANGUAGES) {
    if (!fs.existsSync(files[lang])) fail(where, `program "${program.id}" is missing ${path.relative(CONTENT, files[lang])}`);
  }
  const table = program.kind === "io" ? IO_REFERENCES : REFERENCES;
  if (!table[program.reference]) fail(where, `program "${program.id}" uses reference "${program.reference}", which does not exist`);
  const testsPath = programTestsFile(baseDir, program);
  if (!fs.existsSync(testsPath)) {
    fail(where, `program "${program.id}" has no tests.json`);
    return;
  }
  const tests = testFileSchema.safeParse(JSON.parse(fs.readFileSync(testsPath, "utf8")));
  if (!tests.success) {
    for (const issue of tests.error.issues) fail(path.relative(CONTENT, testsPath), `${issue.path.join(".")}: ${issue.message}`);
    return;
  }
  const covered = new Set([...tests.data.cases.map((c) => c.category), ...tests.data.notApplicable.map((n) => n.category)]);
  for (const cat of CATEGORIES) if (!covered.has(cat)) fail(path.relative(CONTENT, testsPath), `no "${cat}" case and no written reason`);
}

/** Every point the tracer can emit must be marked in each language file of the program. */
function checkMarkers(where: string, baseDir: string, tracerId: string, program: Program | undefined) {
  const def = TRACERS[tracerId];
  if (!def) return fail(where, `tracer "${tracerId}" is not in src/visualiser/registry.ts`);
  if (!program) return fail(where, `tracer "${tracerId}" points to a program that does not exist`);
  const files = programFiles(baseDir, program);
  for (const lang of LANGUAGES) {
    if (!fs.existsSync(files[lang])) continue;
    const marks = findMarkers(fs.readFileSync(files[lang], "utf8"));
    for (const point of def.points) {
      if (!(point in marks)) fail(where, `${path.relative(CONTENT, files[lang])} has no "@viz:${point}" marker (needed by tracer "${tracerId}")`);
    }
  }
}

function checkTermIds(where: string, text: string) {
  for (const id of findManualTermIds(text)) if (!termIds.has(id)) fail(where, `<T id="${id}"> uses a word that is not in the glossary`);
}

for (const [groupId, topicId, dir] of listLessonDirs()) {
  const rel = path.relative(CONTENT, dir).replace(/\\/g, "/");
  lessonCount++;
  const parsed = lessonSchema.safeParse(JSON.parse(fs.readFileSync(path.join(dir, "lesson.json"), "utf8")));
  if (!parsed.success) {
    for (const issue of parsed.error.issues) fail(`${rel}/lesson.json`, `${issue.path.join(".")}: ${issue.message}`);
    continue;
  }
  const lesson = parsed.data;

  // The folder must match the topic and group in groups.json.
  if (lesson.id !== topicId) fail(rel, `lesson id "${lesson.id}" must match its folder name "${topicId}"`);
  if (lesson.group !== groupId) fail(rel, `lesson group "${lesson.group}" must match its folder "${groupId}"`);
  if (topicGroup.get(lesson.id) !== lesson.group) fail(rel, `topic "${lesson.id}" is not listed under "${lesson.group}" in groups.json`);
  for (const p of lesson.prerequisites) if (!topicIds.has(p)) fail(rel, `prerequisite "${p}" is not a topic`);
  for (const t of lesson.terms) if (!termIds.has(t)) fail(rel, `term "${t}" is not in the glossary`);

  // lesson.mdx must have the four prose sections, in order, and nothing else at heading level 2.
  const mdxPath = path.join(dir, "lesson.mdx");
  if (!fs.existsSync(mdxPath)) fail(rel, "lesson.mdx is missing");
  else {
    const mdx = fs.readFileSync(mdxPath, "utf8");
    const headings = [...mdx.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]!);
    if (JSON.stringify(headings) !== JSON.stringify(LESSON_MDX_HEADINGS)) {
      fail(`${rel}/lesson.mdx`, `level-2 headings must be exactly: ${LESSON_MDX_HEADINGS.join(" → ")}. Found: ${headings.join(" → ") || "none"}`);
    }
    checkTermIds(`${rel}/lesson.mdx`, mdx);
  }

  // Programs, tests, and markers.
  const programIds = new Set<string>();
  for (const p of lesson.programs) {
    if (programIds.has(p.id)) fail(rel, `program id "${p.id}" is used twice`);
    programIds.add(p.id);
    checkProgram(rel, dir, p);
  }
  const byId = new Map(lesson.programs.map((p) => [p.id, p]));
  for (const v of lesson.visualisers) checkMarkers(rel, dir, v.tracer, byId.get(v.program));
  if (lesson.compare) {
    checkMarkers(rel, dir, lesson.compare.brute.tracer, byId.get(lesson.compare.brute.program));
    checkMarkers(rel, dir, lesson.compare.optimal.tracer, byId.get(lesson.compare.optimal.program));
  }
  for (const v of lesson.visualisers) {
    const def = TRACERS[v.tracer];
    if (def && !def.parse(v.defaultInput).ok) fail(rel, `default input "${v.defaultInput}" is not valid for tracer "${v.tracer}"`);
  }

  // Practice problems: every listed problem exists with the right difficulty, and no folder is left unlisted.
  const listed = new Map<string, string>();
  for (const level of ["easy", "medium", "hard"] as const) for (const id of lesson.problems[level]) listed.set(id, level);
  const found = new Set<string>();
  for (const pdir of listProblemDirs(dir)) {
    const prel = path.relative(CONTENT, pdir).replace(/\\/g, "/");
    problemCount++;
    const pp = problemSchema.safeParse(JSON.parse(fs.readFileSync(path.join(pdir, "problem.json"), "utf8")));
    if (!pp.success) {
      for (const issue of pp.error.issues) fail(`${prel}/problem.json`, `${issue.path.join(".")}: ${issue.message}`);
      continue;
    }
    const problem = pp.data;
    found.add(problem.id);
    if (problem.id !== path.basename(pdir)) fail(prel, `problem id "${problem.id}" must match its folder name`);
    if (problem.lesson !== lesson.id) fail(prel, `problem says lesson "${problem.lesson}", but it is inside "${lesson.id}"`);
    if (!listed.has(problem.id)) fail(prel, `problem is not listed in lesson.json "problems"`);
    else if (listed.get(problem.id) !== problem.difficulty) fail(prel, `problem is "${problem.difficulty}" but lesson.json lists it under "${listed.get(problem.id)}"`);
    checkProgram(prel, pdir, problem.program);
  }
  for (const id of listed.keys()) if (!found.has(id)) fail(rel, `lesson.json lists problem "${id}", but there is no folder for it`);
}

// Problem ids must be unique across the whole site, because each one gets the page /practice/<id>/.
{
  const ids = listLessonDirs().flatMap(([, , d]) => listProblemDirs(d).map((p) => path.basename(p)));
  for (const d of duplicates(ids)) fail("lessons/", `problem id "${d}" is used in more than one lesson`);
}

// ---------- Report ----------
if (problems.length > 0) {
  console.error(`\nContent check failed with ${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  console.error("");
  process.exit(1);
}
console.log(
  `Content check passed: ${groups.length} groups, ${topicIds.size} topics, ${terms.length} glossary words, ` +
    `${patternsFile?.patterns.length ?? 0} patterns, ${plansFile?.plans.length ?? 0} plans, ${lessonCount} lessons, ${problemCount} problems.`,
);
