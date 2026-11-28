/**
 * Schemas for lessons, practice problems, and test files.
 *
 * Folder layout of one lesson (the folder name is the topic id from groups.json):
 *
 *   content/lessons/<group-id>/<topic-id>/
 *     lesson.json            structured data (this schema)
 *     lesson.mdx             prose: Real-life example, Simple definition, Why it exists, Visual explanation
 *     code/<program-id>/     solution.c, Solution.java, solution.py, solution.js, tests.json
 *     problems/<problem-id>/ problem.json, code/ (the 4 files + tests.json)
 */
import { z } from "zod";
import { idSchema, levelSchema } from "./schema";

// ---------- Function signatures (used to generate test drivers) ----------

/** Types a function may take. "tree" is a binary tree written in level order, with null for a missing child. */
export const paramTypeSchema = z.enum(["int", "long", "bool", "int[]", "tree"]);
export const returnTypeSchema = z.enum(["int", "long", "bool", "int[]"]);
export type ParamType = z.infer<typeof paramTypeSchema>;
export type ReturnType = z.infer<typeof returnTypeSchema>;

export const signatureSchema = z.object({
  /** Function name in camelCase. Python uses the snake_case form automatically. */
  name: z.string().regex(/^[a-z][A-Za-z0-9]*$/, "Use camelCase, for example maxSubarraySum."),
  params: z.array(z.object({ name: z.string().regex(/^[a-z][A-Za-z0-9]*$/), type: paramTypeSchema })).min(1),
  returns: returnTypeSchema,
});
export type Signature = z.infer<typeof signatureSchema>;

/** The four code files that every program folder must have. */
export const LANGUAGE_FILES = {
  c: "solution.c",
  java: "Solution.java",
  python: "solution.py",
  js: "solution.js",
} as const;
export type Language = keyof typeof LANGUAGE_FILES;
export const LANGUAGES = Object.keys(LANGUAGE_FILES) as Language[];
export const LANGUAGE_LABEL: Record<Language, string> = { c: "C", java: "Java", python: "Python", js: "JavaScript" };

/**
 * A program is one of two kinds:
 * - "function" (default): a function with a signature. Tests call it with arguments.
 * - "io": a whole program that reads standard input and prints to standard output.
 *   Tests give the input text and the expected printed text. In Java the class is
 *   still called Solution and has a main method.
 */
export const programSchema = z
  .object({
    id: idSchema,
    title: z.string().min(2),
    kind: z.enum(["function", "io"]).default("function"),
    /** Folder with the four code files and tests.json, relative to the lesson or problem folder. */
    dir: z.string().min(1),
    signature: signatureSchema.optional(),
    /** Id of the trusted reference in scripts/algo-tests/references.ts (or IO_REFERENCES for "io"). */
    reference: idSchema,
  })
  .refine((p) => p.kind === "io" || p.signature !== undefined, "A function program needs a signature.");
export type Program = z.infer<typeof programSchema>;

/** The signature of a function program. Throws for an "io" program, which has none. */
export function signatureOf(p: Program): Signature {
  if (!p.signature) throw new Error(`Program "${p.id}" is an input/output program and has no function signature.`);
  return p.signature;
}

/**
 * Compares printed output fairly: spaces at the end of each line and empty lines at the end
 * do not matter, and Windows line endings count the same as normal ones.
 */
export function normaliseOutput(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

// ---------- Test files ----------

export const CATEGORIES = ["normal", "empty", "single", "duplicates", "large", "negative"] as const;
export const categorySchema = z.enum(CATEGORIES);

export const generatorSchema = z.object({
  gen: z.enum([
    "random-int-array",
    "constant-int-array",
    "complete-tree",
    "tree-pre-in",
    "random-int",
    "shuffled-range",
    "array-and-int",
    "sorted-random-int-array",
    "array-and-ints",
    // Input text for "io" programs:
    "io-count-then-numbers",
    "io-pairs",
    "io-matrix",
  ]),
  n: z.number().int().positive(),
  seed: z.number().int().default(1),
  min: z.number().int().optional(),
  max: z.number().int().optional(),
  value: z.number().int().optional(),
  /** Number of columns, for "io-matrix". */
  cols: z.number().int().positive().optional(),
  /** Extra whole numbers that follow the array, for "array-and-ints". */
  extra: z.array(z.number().int()).optional(),
});
export type Generator = z.infer<typeof generatorSchema>;

export const testCaseSchema = z
  .object({
    name: z.string().min(2),
    category: categorySchema,
    input: z.array(z.unknown()).optional(),
    generate: generatorSchema.optional(),
    expected: z.unknown().optional(),
  })
  .refine((c) => (c.input === undefined) !== (c.generate === undefined), "Give either 'input' or 'generate', not both.")
  .refine((c) => c.generate !== undefined || c.expected !== undefined, "A written input needs an 'expected' answer.");
export type TestCase = z.infer<typeof testCaseSchema>;

export const testFileSchema = z.object({
  cases: z.array(testCaseSchema).min(1),
  notApplicable: z.array(z.object({ category: categorySchema, reason: z.string().min(10) })).default([]),
});
export type TestFile = z.infer<typeof testFileSchema>;

// ---------- Lesson ----------

const textList = z.array(z.string().min(3));

export const quizQuestionSchema = z.object({
  q: z.string().min(5),
  options: z.array(z.string().min(1)).min(2).max(5),
  answer: z.number().int().min(0),
  why: z.string().min(5),
}).refine((q) => q.answer < q.options.length, "The answer index must point to one of the options.");
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;

export const visualiserItemSchema = z.object({
  tracer: idSchema,
  title: z.string().min(2),
  /** The program whose code is highlighted while the animation plays. */
  program: idSchema,
  defaultInput: z.string(),
});

export const lessonSchema = z.object({
  id: idSchema,
  group: idSchema,
  title: z.string().min(2),
  level: levelSchema,
  prerequisites: z.array(idSchema),
  /** Glossary ids that this lesson relies on. Each must exist in glossary.json. */
  terms: z.array(idSchema),
  visualisers: z.array(visualiserItemSchema).min(1),
  compare: z
    .object({
      title: z.string(),
      brute: z.object({ tracer: idSchema, program: idSchema, label: z.string() }),
      optimal: z.object({ tracer: idSchema, program: idSchema, label: z.string() }),
      defaultInput: z.string(),
    })
    .optional(),
  programs: z.array(programSchema).min(1),
  complexity: z
    .array(
      z.object({
        label: z.string(),
        time: z.object({ best: z.string(), average: z.string(), worst: z.string() }),
        space: z.string(),
        timeReason: z.string().min(10),
        spaceReason: z.string().min(10),
      }),
    )
    .min(1),
  mistakes: z.array(z.object({ mistake: z.string().min(5), fix: z.string().min(5) })).min(2),
  edgeCases: z.array(z.object({ input: z.string(), expected: z.string(), why: z.string().min(5) })).min(2),
  patterns: z.array(z.object({ name: z.string(), clue: z.string().min(5), example: z.string().min(5) })).min(3).max(5),
  problems: z.object({
    easy: z.array(idSchema).min(1),
    medium: z.array(idSchema).min(1),
    hard: z.array(idSchema).min(1),
  }),
  quiz: z.array(quizQuestionSchema).min(4).max(8),
  summary: z.array(z.string().min(5)).length(5),
  cheatSheet: textList.min(3),
});
export type Lesson = z.infer<typeof lessonSchema>;

/** Headings that lesson.mdx must have, in this order (template sections 1 to 4). */
export const LESSON_MDX_HEADINGS = ["Real-life example", "Simple definition", "Why it exists", "Visual explanation"] as const;

// ---------- Practice problem ----------

export const problemSchema = z.object({
  id: idSchema,
  title: z.string().min(2),
  difficulty: z.enum(["easy", "medium", "hard"]),
  lesson: idSchema,
  statement: z.string().min(20),
  examples: z.array(z.object({ input: z.string(), output: z.string(), explain: z.string().min(5) })).min(1),
  constraints: textList.min(1),
  clues: textList.min(1),
  hints: z.tuple([z.string().min(5), z.string().min(5), z.string().min(5)]),
  walkthrough: z.object({
    restate: z.string().min(10),
    smallExamples: textList.min(1),
    edgeCases: textList.min(1),
    bruteForce: z.object({ idea: z.string().min(10), cost: z.string().min(3) }),
    wastedWork: z.string().min(10),
    pattern: z.string().min(5),
    improveSteps: textList.min(1),
    dryRun: z.array(z.object({ step: z.string(), state: z.string() })).min(2),
    testPlan: textList.min(2),
    complexity: z.object({ time: z.string(), space: z.string(), reason: z.string().min(10) }),
  }),
  whyNotOthers: z.array(z.object({ approach: z.string(), reason: z.string().min(10) })).min(1),
  spotNextTime: z.string().min(10),
  program: programSchema,
  followUps: textList.min(1),
});
export type Problem = z.infer<typeof problemSchema>;
