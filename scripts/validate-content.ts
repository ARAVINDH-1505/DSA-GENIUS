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

// ---------- lessons (from Stage 3) ----------
const lessonsDir = path.join(CONTENT, "lessons");
if (fs.existsSync(lessonsDir) && fs.readdirSync(lessonsDir).length > 0) {
  fail("lessons/", "lesson folders exist, but the lesson schema is added in Stage 3. Remove them or finish Stage 3.");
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
    `${patternsFile?.patterns.length ?? 0} patterns, ${plansFile?.plans.length ?? 0} plans.`,
);
