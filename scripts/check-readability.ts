/**
 * Checks that the text students read stays easy to read.
 * See src/lib/readability.ts for the limits and how they are measured.
 *
 * Run: npm run readability
 * Exits with code 1 if any text breaks a limit.
 */
import fs from "node:fs";
import path from "node:path";
import { LIMITS, analyse, mdxToPlainText } from "../src/lib/readability";
import { lessonSchema, problemSchema } from "../src/content/lessonSchema";
import { listLessonDirs, listProblemDirs } from "../src/content/lessons";
import { record } from "../src/visualiser/core/recorder";
import { TRACERS } from "../src/visualiser/registry";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");

type Doc = { name: string; text: string; checkGrade: boolean };

const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, rel), "utf8"));

// Glossary words count as one easy word (see maskTerms).
const glossary = readJson("glossary.json") as { terms: { term: string; aliases: string[]; short: string }[] };
const termForms = glossary.terms.flatMap((t) => [t.term, ...t.aliases]);

const docs: Doc[] = [];

/** Turns a list of short strings into one document, one sentence each. */
function lines(name: string, items: string[], checkGrade = false): Doc {
  return { name, text: items.map((s) => (/[.!?:]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`)).join(" "), checkGrade };
}

// MDX pages
const pagesDir = path.join(CONTENT, "pages");
for (const f of fs.readdirSync(pagesDir).filter((f) => f.endsWith(".mdx"))) {
  docs.push({ name: `pages/${f}`, text: mdxToPlainText(fs.readFileSync(path.join(pagesDir, f), "utf8")), checkGrade: true });
}

// Short texts in JSON files. Grade level is noisy on very short texts, so we only check sentence rules there.
const groups = readJson("groups.json") as { groups: { title: string; short: string; topics: { short: string }[] }[] };
docs.push(lines("groups.json", groups.groups.flatMap((g) => [g.short, ...g.topics.map((t) => t.short)])));
docs.push(lines("glossary.json", glossary.terms.map((t) => t.short)));

const patterns = readJson("patterns.json") as { patterns: { clue: string; why: string }[] };
docs.push(lines("patterns.json", patterns.patterns.flatMap((p) => [p.clue, p.why]), true));

const plans = readJson("roadmap/plans.json") as { plans: { who: string; suggestion: string }[] };
docs.push(lines("roadmap/plans.json", plans.plans.flatMap((p) => [p.who, p.suggestion])));

const site = readJson("site.json") as {
  hero: { lead: string; note: string };
  features: { text: string }[];
  method: { text: string }[];
  honesty: string;
};
docs.push(
  lines(
    "site.json",
    [site.hero.lead, site.hero.note, ...site.features.map((f) => f.text), ...site.method.map((m) => m.text), site.honesty],
    true,
  ),
);

// Lessons and problems
for (const [, topic, dir] of listLessonDirs()) {
  const mdxPath = path.join(dir, "lesson.mdx");
  if (fs.existsSync(mdxPath)) docs.push({ name: `${topic}/lesson.mdx`, text: mdxToPlainText(fs.readFileSync(mdxPath, "utf8")), checkGrade: true });
  const l = lessonSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "lesson.json"), "utf8")));
  docs.push(
    lines(
      `${topic}/lesson.json`,
      [
        ...l.complexity.flatMap((c) => [c.timeReason, c.spaceReason]),
        ...l.mistakes.flatMap((m) => [m.mistake, m.fix]),
        ...l.edgeCases.map((e) => e.why),
        ...l.patterns.flatMap((p) => [p.clue, p.example]),
        ...l.quiz.flatMap((q) => [q.q, q.why]),
        ...l.summary,
      ],
      true,
    ),
  );
  for (const pdir of listProblemDirs(dir)) {
    const p = problemSchema.parse(JSON.parse(fs.readFileSync(path.join(pdir, "problem.json"), "utf8")));
    const w = p.walkthrough;
    docs.push(
      lines(
        `${p.id}/problem.json`,
        [
          p.statement,
          ...p.examples.map((e) => e.explain),
          ...p.hints,
          w.restate,
          ...w.smallExamples,
          ...w.edgeCases,
          w.bruteForce.idea,
          w.wastedWork,
          w.pattern,
          ...w.improveSteps,
          ...w.testPlan,
          w.complexity.reason,
          ...p.whyNotOthers.map((o) => o.reason),
          p.spotNextTime,
          ...p.followUps,
        ],
        true,
      ),
    );
  }
}

// Animation captions: run every tracer on its sample inputs and check each caption and "what changed" note.
for (const def of Object.values(TRACERS)) {
  const texts = new Set<string>();
  for (const s of def.samples) {
    const r = record(def, s.input);
    if (r.ok) for (const step of r.steps) texts.add(step.caption).add(step.changed);
  }
  texts.add(def.inputHelp);
  docs.push(lines(`captions: ${def.id}`, [...texts]));
}

// ---------- Report ----------
let failed = 0;
console.log(
  `Readability limits: average sentence ≤ ${LIMITS.maxAverageSentenceWords} words, ` +
    `any sentence ≤ ${LIMITS.maxSentenceWords} words, grade ≤ ${LIMITS.maxGrade} (for texts of ${LIMITS.minWordsForGrade}+ words).\n`,
);
for (const doc of docs) {
  const r = analyse(doc.text, termForms);
  const problems = doc.checkGrade ? r.problems : r.problems.filter((p) => !p.startsWith("Grade level"));
  const status = problems.length === 0 ? "ok  " : "FAIL";
  console.log(
    `${status} ${doc.name.padEnd(34)} words ${String(r.words).padStart(5)}  avg sentence ${r.averageSentenceWords.toFixed(1).padStart(4)}  grade ${r.grade.toFixed(1).padStart(4)}`,
  );
  for (const p of problems) console.log(`       - ${p}`);
  if (problems.length) failed++;
}

if (failed > 0) {
  console.error(`\nReadability check failed for ${failed} file(s).`);
  process.exit(1);
}
console.log("\nReadability check passed.");
