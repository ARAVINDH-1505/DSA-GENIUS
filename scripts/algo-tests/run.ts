/**
 * Runs every solution, in every language, on every test case.
 *
 * Run: npm run test:algos
 *
 * Environment options:
 *   ALGO_TESTS_REQUIRE_ALL=1   A missing language tool (python, node, javac/java, gcc) is a failure.
 *                              CI sets this. Without it, a missing tool is skipped with a warning.
 *   ALGO_TESTS_SANITIZE=1      Build C with AddressSanitizer and UndefinedBehaviorSanitizer (Linux CI).
 *   ALGO_TESTS_ONLY=<text>     Only run programs whose id contains this text.
 *
 * Exit code 1 if any test fails.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { CATEGORIES, testFileSchema, type Language, type Program, type TestFile } from "../../src/content/lessonSchema";
import { listLessonDirs, listProblemDirs, programFiles, programTestsFile } from "../../src/content/lessons";
import { lessonSchema, problemSchema } from "../../src/content/lessonSchema";
import { encodeParam, encodeReturn } from "../../src/lib/algo/codec";
import { cDriver, javaDriver, jsDriver, pythonDriver } from "../../src/lib/algo/drivers";
import { generate } from "./generators";
import { REFERENCES } from "./references";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const WORK = path.join(ROOT, ".algo-tests");
const REQUIRE_ALL = process.env.ALGO_TESTS_REQUIRE_ALL === "1";
const SANITIZE = process.env.ALGO_TESTS_SANITIZE === "1";
const ONLY = process.env.ALGO_TESTS_ONLY ?? "";
const TIMEOUT_MS = 120_000;

type Prepared = { name: string; category: string; stdin: string; expected: string };
type Job = { program: Program; baseDir: string; where: string };

const failures: string[] = [];
const warnings: string[] = [];
let passedRuns = 0;

// ---------- Find language tools ----------

function works(cmd: string, args: string[], mustInclude?: RegExp): boolean {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 20_000, shell: false });
  if (r.error || r.status !== 0) return false;
  return mustInclude ? mustInclude.test(`${r.stdout}${r.stderr}`) : true;
}

function findTool(candidates: string[], args: string[], mustInclude?: RegExp): string | null {
  for (const c of candidates) if (works(c, args, mustInclude)) return c;
  return null;
}

/**
 * On Windows, GCC often comes from MSYS2 and is not on the PATH. We also look in its usual folders.
 * You can point to any compiler with ALGO_TESTS_GCC=<full path>.
 */
const WINDOWS_GCC = ["ucrt64", "mingw64", "clang64"].map((d) => `C:\\msys64\\${d}\\bin\\gcc.exe`);
const gccCandidates = [
  ...(process.env.ALGO_TESTS_GCC ? [process.env.ALGO_TESTS_GCC] : []),
  "gcc",
  "cc",
  ...(process.platform === "win32" ? WINDOWS_GCC.filter((p) => fs.existsSync(p)) : []),
];

const tools = {
  python: findTool(["python3", "python"], ["--version"], /Python 3\./),
  node: process.execPath,
  javac: findTool(["javac"], ["-version"]),
  java: findTool(["java"], ["-version"]),
  gcc: findTool(gccCandidates, ["--version"]),
};

// A compiler outside the PATH needs its own folder on the PATH to find its helper programs and DLLs.
const EXTRA_PATH = tools.gcc && path.isAbsolute(tools.gcc) ? path.dirname(tools.gcc) : "";
if (EXTRA_PATH) process.env.PATH = `${EXTRA_PATH}${path.delimiter}${process.env.PATH ?? ""}`;

const available: Record<Language, boolean> = {
  python: tools.python !== null,
  js: true,
  java: tools.javac !== null && tools.java !== null,
  c: tools.gcc !== null,
};

const TOOL_NAME: Record<Language, string> = { python: "Python 3", js: "Node.js", java: "Java (javac and java)", c: "a C compiler (gcc)" };
for (const lang of Object.keys(available) as Language[]) {
  if (!available[lang]) {
    const msg = `${TOOL_NAME[lang]} was not found, so ${lang.toUpperCase()} solutions were NOT tested.`;
    if (REQUIRE_ALL) failures.push(msg);
    else warnings.push(msg);
  }
}

// ---------- Find programs ----------

const jobs: Job[] = [];
for (const [, topic, dir] of listLessonDirs()) {
  const lesson = lessonSchema.safeParse(JSON.parse(fs.readFileSync(path.join(dir, "lesson.json"), "utf8")));
  if (!lesson.success) {
    failures.push(`${topic}/lesson.json is not valid. Run "npm run validate" for details.`);
    continue;
  }
  for (const program of lesson.data.programs) jobs.push({ program, baseDir: dir, where: `${topic} › ${program.id}` });
  for (const pdir of listProblemDirs(dir)) {
    const problem = problemSchema.safeParse(JSON.parse(fs.readFileSync(path.join(pdir, "problem.json"), "utf8")));
    if (!problem.success) {
      failures.push(`${path.basename(pdir)}/problem.json is not valid. Run "npm run validate" for details.`);
      continue;
    }
    jobs.push({ program: problem.data.program, baseDir: pdir, where: `${topic} › problem ${problem.data.id}` });
  }
}

// ---------- Prepare test cases ----------

function prepare(job: Job): Prepared[] | null {
  const file = programTestsFile(job.baseDir, job.program);
  if (!fs.existsSync(file)) {
    failures.push(`${job.where}: tests.json is missing.`);
    return null;
  }
  const parsed = testFileSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
  if (!parsed.success) {
    failures.push(`${job.where}: tests.json is not valid (${parsed.error.issues[0]?.message}).`);
    return null;
  }
  const tests: TestFile = parsed.data;

  // Every category must be tested, or have a written reason.
  const covered = new Set([...tests.cases.map((c) => c.category), ...tests.notApplicable.map((n) => n.category)]);
  for (const cat of CATEGORIES) {
    if (!covered.has(cat)) failures.push(`${job.where}: no "${cat}" test case and no written reason in notApplicable.`);
  }

  const reference = REFERENCES[job.program.reference];
  if (!reference) {
    failures.push(`${job.where}: reference "${job.program.reference}" does not exist in references.ts.`);
    return null;
  }

  const sig = job.program.signature;
  const out: Prepared[] = [];
  for (const c of tests.cases) {
    try {
      const input = c.generate ? generate(c.generate) : c.input!;
      if (input.length !== sig.params.length) {
        throw new Error(`has ${input.length} input value(s), but the function takes ${sig.params.length}`);
      }
      const refAnswer = reference(...structuredClone(input));
      if (c.expected !== undefined) {
        const want = encodeReturn(sig.returns, c.expected);
        const ref = encodeReturn(sig.returns, refAnswer);
        if (want !== ref) {
          throw new Error(`expected answer (${short(want)}) disagrees with the reference answer (${short(ref)})`);
        }
      }
      out.push({
        name: c.name,
        category: c.category,
        stdin: sig.params.map((p, i) => encodeParam(p.type, input[i])).join("\n"),
        expected: encodeReturn(sig.returns, c.expected ?? refAnswer),
      });
    } catch (e) {
      failures.push(`${job.where}: case "${c.name}" ${(e as Error).message}.`);
    }
  }
  return out;
}

function short(s: string, max = 120): string {
  return s.length > max ? `${s.slice(0, max)}… (${s.length} chars)` : s;
}

// ---------- Run one language ----------

type RunResult = { ok: true; lines: string[] } | { ok: false; error: string };

function run(cmd: string, args: string[], stdin: string, cwd: string): RunResult {
  const r = spawnSync(cmd, args, {
    cwd,
    input: stdin,
    encoding: "utf8",
    timeout: TIMEOUT_MS,
    maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1", PYTHONIOENCODING: "utf-8" },
  });
  if (r.error) return { ok: false, error: r.error.message };
  if (r.status !== 0) return { ok: false, error: `exit code ${r.status}\n${(r.stderr || r.stdout || "").slice(0, 2000)}` };
  return { ok: true, lines: r.stdout.replace(/\r/g, "").split("\n").filter((l, i, a) => !(i === a.length - 1 && l === "")) };
}

function runLanguage(lang: Language, job: Job, stdin: string, work: string): RunResult {
  const files = programFiles(job.baseDir, job.program);
  const sig = job.program.signature;
  if (!fs.existsSync(files[lang])) return { ok: false, error: `missing file ${path.relative(ROOT, files[lang])}` };

  switch (lang) {
    case "python": {
      const driver = path.join(work, "driver.py");
      fs.writeFileSync(driver, pythonDriver(sig, path.dirname(files.python)));
      return run(tools.python!, ["-X", "utf8", driver], stdin, work);
    }
    case "js": {
      const driver = path.join(work, "driver.mjs");
      fs.writeFileSync(driver, jsDriver(sig, pathToFileURL(files.js).href));
      return run(tools.node, [driver], stdin, work);
    }
    case "java": {
      const jdir = path.join(work, "java");
      fs.mkdirSync(jdir, { recursive: true });
      fs.copyFileSync(files.java, path.join(jdir, "Solution.java"));
      fs.writeFileSync(path.join(jdir, "Main.java"), javaDriver(sig));
      const compile = run(tools.javac!, ["-encoding", "UTF-8", "-Xlint:all,-auxiliaryclass", "-Werror", "-d", jdir, "Solution.java", "Main.java"], "", jdir);
      if (!compile.ok) return { ok: false, error: `compile failed: ${compile.error}` };
      return run(tools.java!, ["-Xss64m", "-cp", jdir, "Main"], stdin, jdir);
    }
    case "c": {
      const src = path.join(work, "driver.c");
      const exe = path.join(work, process.platform === "win32" ? "driver.exe" : "driver");
      fs.writeFileSync(src, cDriver(sig, files.c));
      const flags = ["-std=c11", "-O2", "-Wall", "-Wextra", "-Werror", "-o", exe, src];
      if (SANITIZE) flags.unshift("-fsanitize=address,undefined", "-fno-omit-frame-pointer", "-fno-sanitize-recover=all");
      const compile = run(tools.gcc!, flags, "", work);
      if (!compile.ok) return { ok: false, error: `compile failed: ${compile.error}` };
      return run(exe, [], stdin, work);
    }
  }
}

// ---------- Main ----------

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

const langs = (["c", "java", "python", "js"] as Language[]).filter((l) => available[l]);
const selected = jobs.filter((j) => j.program.id.includes(ONLY) || j.where.includes(ONLY));
console.log(`Testing ${selected.length} program(s) in: ${langs.map((l) => l.toUpperCase()).join(", ") || "no languages"}\n`);

for (const job of selected) {
  const cases = prepare(job);
  if (!cases || cases.length === 0) continue;
  const stdin = `${cases.length}\n${cases.map((c) => c.stdin).join("\n")}\n`;
  const status: string[] = [];

  for (const lang of langs) {
    const work = path.join(WORK, job.where.replace(/[^a-z0-9]+/gi, "_"), lang);
    fs.mkdirSync(work, { recursive: true });
    const started = Date.now();
    const result = runLanguage(lang, job, stdin, work);
    const ms = Date.now() - started;
    if (!result.ok) {
      failures.push(`${job.where} [${lang}]: ${result.error}`);
      status.push(`${lang}:FAIL`);
      continue;
    }
    let bad = 0;
    cases.forEach((c, i) => {
      const got = result.lines[i];
      if (got === undefined || got.trim() !== c.expected) {
        bad++;
        failures.push(
          `${job.where} [${lang}] case "${c.name}" (${c.category}):\n      expected ${short(c.expected)}\n      got      ${short(got ?? "(no output)")}`,
        );
      }
    });
    if (result.lines.length > cases.length) {
      failures.push(`${job.where} [${lang}]: printed ${result.lines.length} lines for ${cases.length} cases.`);
      bad++;
    }
    if (bad === 0) passedRuns++;
    status.push(`${lang}:${bad === 0 ? "ok" : `${bad} failed`} (${ms} ms)`);
  }
  console.log(`  ${job.where.padEnd(42)} ${cases.length} cases   ${status.join("  ")}`);
}

if (warnings.length) {
  console.log("\nWarnings:");
  for (const w of warnings) console.log(`  ! ${w}`);
}
if (failures.length) {
  console.error(`\nAlgorithm tests FAILED (${failures.length} problem(s)):\n`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`\nAlgorithm tests passed: ${passedRuns} program-language run(s).`);
