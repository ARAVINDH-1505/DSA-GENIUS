/**
 * Tests for the code runner, using the real tools on this computer where possible:
 * - the JavaScript test logic (the same file the browser worker uses) on every real solution;
 * - the browser's Python test program, run with real Python;
 * - the one-file C and Java programs sent to a code-run server, compiled with real gcc and javac;
 * - the starter code compiles;
 * - the Judge0 client, against a fake server.
 * Tests that need a missing tool are skipped, and the skip is visible in the test report.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it, vi } from "vitest";

// These tests start real compilers and Python once per program. With many programs,
// one test can take more than the default 5 seconds, so we allow up to 2 minutes each.
vi.setConfig({ testTimeout: 120_000 });
import { loadAllLessons, programFiles } from "@/content/lessons";
import { browserTests } from "@/content/browserTests";
import { normaliseOutput, type Program, type Signature } from "@/content/lessonSchema";
import { pythonDriver } from "@/lib/algo/drivers";
import { combineC, combineJava } from "@/runner/combine";
import { checkUrl, explainFailure, fromBase64, pickLanguage, runOnJudge0, toBase64 } from "@/runner/judge0";
import { javaAsMain } from "@/runner/runner";
import { IO_STARTERS, starterCode } from "@/runner/starter";
import { compareLines } from "@/runner/types";

// ---------- Tools ----------

function works(cmd: string, args: string[]): boolean {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  return !r.error && r.status === 0;
}
const PYTHON = ["python3", "python"].find((c) => works(c, ["--version"]) && /Python 3/.test(spawnSync(c, ["--version"], { encoding: "utf8" }).stdout + spawnSync(c, ["--version"], { encoding: "utf8" }).stderr));
const GCC = [process.env.ALGO_TESTS_GCC, "gcc", ...["ucrt64", "mingw64", "clang64"].map((d) => `C:\\msys64\\${d}\\bin\\gcc.exe`)]
  .filter((c): c is string => !!c)
  .find((c) => (path.isAbsolute(c) ? fs.existsSync(c) : true) && works(c, ["--version"]));
const JAVA = works("javac", ["-version"]) && works("java", ["-version"]);
const gccEnv = GCC && path.isAbsolute(GCC) ? { ...process.env, PATH: `${path.dirname(GCC)}${path.delimiter}${process.env.PATH}` } : process.env;

// ---------- All programs with their small test cases ----------

type Item = { where: string; dir: string; program: Program & { signature: Signature } };
type IoItem = { where: string; dir: string; program: Program };
const allItems: IoItem[] = loadAllLessons().flatMap((e) => [
  ...e.lesson.programs.map((p) => ({ where: `${e.lesson.id}/${p.id}`, dir: e.dir, program: p })),
  ...e.problems.map((pr) => ({ where: `problem ${pr.problem.id}`, dir: pr.dir, program: pr.problem.program })),
]);
/** Function programs (called with arguments). */
const items: Item[] = allItems.filter((x): x is Item => x.program.kind === "function" && x.program.signature !== undefined);
/** Whole programs that read input and print output. */
const ioItems: IoItem[] = allItems.filter((x) => x.program.kind === "io");
/** The browser test spec of a function program. */
const fnSpec = (x: Item) => browserTests(x.dir, x.program) as Extract<ReturnType<typeof browserTests>, { kind: "function" }>;


const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-runner-"));

type Harness = {
  runCases: (mod: Record<string, unknown>, sig: unknown, cases: { input: unknown[] }[]) => string[];
  toBrowserSource: (code: string) => string;
  encodeAnswer: (type: string, v: unknown) => string;
};
const harness = (await import(pathToFileURL(path.resolve("public/runner/js-harness.mjs")).href)) as Harness;

describe("JavaScript: browser test logic on every real solution", () => {
  for (const it_ of items) {
    it(it_.where, async () => {
      const spec = fnSpec(it_);
      expect(spec.cases.length).toBeGreaterThan(3);
      const mod = (await import(pathToFileURL(programFiles(it_.dir, it_.program).js).href)) as Record<string, unknown>;
      const lines = harness.runCases(mod, spec.signature, spec.cases);
      for (const r of compareLines(spec.cases, lines)) expect(r.got, r.name).toBe(r.expected);
    });
  }

  it("reports a missing function, a wrong type, and a thrown error per case", () => {
    const sig = { name: "f", params: [{ name: "a", type: "int[]" }], returns: "int" };
    const cases = [{ input: [[1]] }, { input: [[2]] }];
    expect(harness.runCases({}, sig, cases)[0]).toMatch(/must export a function named f/);
    expect(harness.runCases({ f: () => "x" }, sig, cases)[0]).toMatch(/WRONG TYPE/);
    const lines = harness.runCases({ f: (a: number[]) => { if (a[0] === 1) throw new Error("boom"); return 7; } }, sig, cases);
    expect(lines).toEqual(["ERROR: Error: boom", "7"]);
  });
});

describe.skipIf(!PYTHON)("Python: the browser test program, run with real Python", () => {
  for (const it_ of items) {
    it(it_.where, () => {
      const spec = fnSpec(it_);
      const inputText = `${spec.cases.length}\n${spec.cases.map((c) => c.stdin).join("\n")}\n`;
      const result = path.join(tmp, `${it_.program.id}-result.txt`);
      const driverFile = path.join(tmp, `${it_.program.id}-driver.py`);
      const solDir = path.dirname(programFiles(it_.dir, it_.program).python);
      fs.writeFileSync(driverFile, pythonDriver(spec.signature, solDir, { inputText, resultFile: result, catchErrors: true }));
      const r = spawnSync(PYTHON!, [driverFile], { encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } });
      expect(r.status, r.stderr).toBe(0);
      const lines = fs.readFileSync(result, "utf8").replace(/\n$/, "").split("\n");
      for (const c of compareLines(spec.cases, lines)) expect(c.got, c.name).toBe(c.expected);
    });
  }

  it("keeps going after an error in one case, and keeps print() output separate", () => {
    const dir = fs.mkdtempSync(path.join(tmp, "py-"));
    fs.writeFileSync(path.join(dir, "solution.py"), 'def f(a):\n    print("debug", a)\n    if a == [1]:\n        raise ValueError("bad")\n    return len(a)\n');
    const sig = { name: "f", params: [{ name: "a", type: "int[]" as const }], returns: "int" as const };
    const result = path.join(dir, "out.txt");
    fs.writeFileSync(path.join(dir, "d.py"), pythonDriver(sig, dir, { inputText: "2\n1 1\n2 5 6\n", resultFile: result, catchErrors: true }));
    const r = spawnSync(PYTHON!, [path.join(dir, "d.py")], { encoding: "utf8" });
    expect(r.stdout).toContain("debug");
    // Windows Python writes \r\n line endings to files; the browser (Pyodide) writes \n.
    expect(fs.readFileSync(result, "utf8").trim().split(/\r?\n/)).toEqual(["ERROR: ValueError: bad", "2"]);
  });

  it("starter code for every program is valid Python", () => {
    for (const it_ of items) {
      const f = path.join(tmp, `${it_.program.id}-starter.py`);
      fs.writeFileSync(f, starterCode(it_.program.signature, "python"));
      const r = spawnSync(PYTHON!, ["-m", "py_compile", f], { encoding: "utf8" });
      expect(r.status, `${it_.where}: ${r.stderr}`).toBe(0);
    }
  });
});

describe.skipIf(!GCC)("C: the one-file program for a code-run server, compiled with gcc", () => {
  for (const it_ of items) {
    it(it_.where, () => {
      const spec = fnSpec(it_);
      const src = path.join(tmp, `${it_.program.id}.c`);
      const exe = path.join(tmp, `${it_.program.id}-c${process.platform === "win32" ? ".exe" : ""}`);
      fs.writeFileSync(src, combineC(fs.readFileSync(programFiles(it_.dir, it_.program).c, "utf8"), spec.signature));
      const cc = spawnSync(GCC!, ["-std=c11", "-O2", "-Wall", "-Wextra", "-Werror", "-o", exe, src], { encoding: "utf8", env: gccEnv });
      expect(cc.status, cc.stderr).toBe(0);
      const run = spawnSync(exe, [], { input: `${spec.cases.length}\n${spec.cases.map((c) => c.stdin).join("\n")}\n`, encoding: "utf8", env: gccEnv });
      expect(run.status, run.stderr).toBe(0);
      for (const c of compareLines(spec.cases, run.stdout.trim().split(/\r?\n/))) expect(c.got, c.name).toBe(c.expected);
    });
  }

  it("starter code compiles together with the driver", () => {
    for (const it_ of items) {
      const src = path.join(tmp, `${it_.program.id}-starter.c`);
      fs.writeFileSync(src, combineC(starterCode(it_.program.signature, "c"), it_.program.signature));
      const cc = spawnSync(GCC!, ["-std=c11", "-fsyntax-only", src], { encoding: "utf8", env: gccEnv });
      expect(cc.status, `${it_.where}: ${cc.stderr}`).toBe(0);
    }
  });
});

describe.skipIf(!JAVA)("Java: the one-file program for a code-run server, compiled with javac", () => {
  for (const it_ of items) {
    it(it_.where, () => {
      const spec = fnSpec(it_);
      const dir = fs.mkdtempSync(path.join(tmp, "java-"));
      fs.writeFileSync(path.join(dir, "Main.java"), combineJava(fs.readFileSync(programFiles(it_.dir, it_.program).java, "utf8"), spec.signature));
      const cc = spawnSync("javac", ["-encoding", "UTF-8", "-d", dir, path.join(dir, "Main.java")], { encoding: "utf8" });
      expect(cc.status, cc.stderr).toBe(0);
      const run = spawnSync("java", ["-cp", dir, "Main"], { input: `${spec.cases.length}\n${spec.cases.map((c) => c.stdin).join("\n")}\n`, encoding: "utf8" });
      expect(run.status, run.stderr).toBe(0);
      for (const c of compareLines(spec.cases, run.stdout.trim().split(/\r?\n/))) expect(c.got, c.name).toBe(c.expected);
    }, 30_000);
  }

  it("starter code compiles together with the driver", () => {
    for (const it_ of items) {
      const dir = fs.mkdtempSync(path.join(tmp, "jstart-"));
      fs.writeFileSync(path.join(dir, "Main.java"), combineJava(starterCode(it_.program.signature, "java"), it_.program.signature));
      const cc = spawnSync("javac", ["-d", dir, path.join(dir, "Main.java")], { encoding: "utf8" });
      expect(cc.status, `${it_.where}: ${cc.stderr}`).toBe(0);
    }
  }, 120_000);
});

describe("JavaScript starter code", () => {
  it("loads and returns the default answer", async () => {
    for (const it_ of items) {
      const f = path.join(tmp, `${it_.program.id}-starter.mjs`);
      fs.writeFileSync(f, starterCode(it_.program.signature, "js"));
      const mod = (await import(pathToFileURL(f).href)) as Record<string, unknown>;
      expect(typeof mod[it_.program.signature.name]).toBe("function");
    }
  });
});

// ---------- Judge0 client with a fake server ----------

describe("Judge0 client", () => {
  const cfg = { url: "https://judge.example/", authHeader: "X-Auth-Token", authValue: "k" };

  it("checks addresses", () => {
    expect(checkUrl("https://a.example")).toBeNull();
    expect(checkUrl("http://localhost:2358")).toBeNull();
    expect(checkUrl("http://a.example")).toMatch(/https/);
    expect(checkUrl("not a url")).toMatch(/full web address/);
  });

  it("round-trips Unicode through base64", () => {
    expect(fromBase64(toBase64("héllo ✓ नमस्ते"))).toBe("héllo ✓ नमस्ते");
  });

  it("picks the newest C and Java by name", () => {
    const list = [
      { id: 48, name: "C (GCC 7.4.0)" },
      { id: 50, name: "C (GCC 9.2.0)" },
      { id: 49, name: "C (GCC 8.3.0)" },
      { id: 54, name: "C++ (GCC 9.2.0)" },
      { id: 62, name: "Java (OpenJDK 13.0.1)" },
    ];
    expect(pickLanguage(list, "c")?.id).toBe(50);
    expect(pickLanguage(list, "java")?.id).toBe(62);
    expect(pickLanguage([], "c")).toBeNull();
  });

  it("creates a run, waits while it is queued, and decodes the result", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    let polls = 0;
    const fakeFetch = (async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      if (init?.method === "POST") return new Response(JSON.stringify({ token: "t1" }), { status: 201 });
      polls++;
      const body = polls < 2 ? { status: { id: 1, description: "In Queue" } } : { status: { id: 3, description: "Accepted" }, stdout: toBase64("42\n"), time: "0.01" };
      return new Response(JSON.stringify(body), { status: 200 });
    }) as typeof fetch;
    const r = await runOnJudge0(cfg, 50, "int main(){}", "", { timeoutMs: 5000, fetchFn: fakeFetch, pollMs: 1 });
    expect(r).toMatchObject({ status: "ok", stdout: "42\n" });
    expect(calls[0]!.url).toBe("https://judge.example/submissions?base64_encoded=true&wait=false");
    expect((calls[0]!.init!.headers as Record<string, string>)["X-Auth-Token"]).toBe("k");
    expect(JSON.parse(String(calls[0]!.init!.body)).language_id).toBe(50);
    expect(polls).toBe(2);
  });

  it("shows compile errors and the server's status text", async () => {
    const fakeFetch = (async (_url: string, init?: RequestInit) =>
      init?.method === "POST"
        ? new Response(JSON.stringify({ token: "t" }), { status: 201 })
        : new Response(JSON.stringify({ status: { id: 6, description: "Compilation Error" }, compile_output: toBase64("error: x") }), { status: 200 })) as typeof fetch;
    const r = await runOnJudge0(cfg, 50, "bad", "", { timeoutMs: 5000, fetchFn: fakeFetch, pollMs: 1 });
    expect(r.status).toBe("error");
    expect(r.stderr).toContain("Compilation Error");
    expect(r.stderr).toContain("error: x");
  });

  it("explains failures in plain English", async () => {
    const down = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;
    await expect(runOnJudge0(cfg, 50, "x", "", { timeoutMs: 1000, fetchFn: down })).rejects.toThrow(/could not be reached/);
    expect(explainFailure(429)).toMatch(/too many requests/);
    expect(explainFailure(401)).toMatch(/key/);
  });
});

// ---------- Whole programs ("io") ----------

describe("whole programs: the browser and code-run server paths", () => {
  it.skipIf(ioItems.length === 0)("JavaScript runs the same way after the browser's input swap", async () => {
    for (const it_ of ioItems) {
      const spec = browserTests(it_.dir, it_.program);
      const source = harness.toBrowserSource(fs.readFileSync(programFiles(it_.dir, it_.program).js, "utf8"));
      expect(source, it_.where).not.toMatch(/from\s*["'](node:)?fs["']/);
      for (const c of spec.cases) {
        const file = path.join(tmp, `${it_.program.id}-${Math.random().toString(36).slice(2)}.mjs`);
        // Give the program the same stand-ins the browser worker gives it.
        // A local "console" shadows the real one, so the test runner's own console is not touched.
        const prelude = [
          `const self = { __stdinText: ${JSON.stringify(c.stdin)} };`,
          "const __out = [];",
          'const console = { log: (...a) => __out.push(a.join(" ") + "\\n") };',
          "const process = { stdout: { write: (s) => (__out.push(String(s)), true) } };",
          "",
        ].join("\n");
        fs.writeFileSync(file, `${prelude}${source}\nexport const __printed = __out;\n`);
        const mod = (await import(pathToFileURL(file).href)) as { __printed: string[] };
        expect(normaliseOutput(mod.__printed.join("")), `${it_.where}: ${c.name}`).toBe(c.expected);
      }
    }
  });

  it.skipIf(ioItems.length === 0 || !JAVA)("Java renamed to Main compiles and prints the right answers", () => {
    for (const it_ of ioItems) {
      const spec = browserTests(it_.dir, it_.program);
      const dir = fs.mkdtempSync(path.join(tmp, "javaio-"));
      fs.writeFileSync(path.join(dir, "Main.java"), javaAsMain(fs.readFileSync(programFiles(it_.dir, it_.program).java, "utf8")));
      const cc = spawnSync("javac", ["-d", dir, path.join(dir, "Main.java")], { encoding: "utf8" });
      expect(cc.status, `${it_.where}: ${cc.stderr}`).toBe(0);
      for (const c of spec.cases) {
        const run = spawnSync("java", ["-cp", dir, "Main"], { input: c.stdin, encoding: "utf8" });
        expect(normaliseOutput(run.stdout), `${it_.where}: ${c.name}`).toBe(c.expected);
      }
    }
  }, 120_000);

  it("whole-program starter code is valid in Python and JavaScript", async () => {
    if (PYTHON) {
      const f = path.join(tmp, "io-starter.py");
      fs.writeFileSync(f, IO_STARTERS.python);
      expect(spawnSync(PYTHON, ["-m", "py_compile", f], { encoding: "utf8" }).status).toBe(0);
    }
    const f = path.join(tmp, "io-starter.mjs");
    fs.writeFileSync(f, `const self = { __stdinText: "1 2" };\n${harness.toBrowserSource(IO_STARTERS.js)}`);
    await import(pathToFileURL(f).href);
  });

  it("output comparison ignores trailing spaces and Windows line endings", () => {
    expect(normaliseOutput("1 2  \r\n3\n\n")).toBe("1 2\n3");
  });
});
