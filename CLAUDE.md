# CLAUDE.md — Rules for DSA Genius

Read this file at the start of every session. The full plan is in `docs/PLAN.md`.

## What this project is

A free, static learning website that teaches Data Structures and Algorithms from zero to interview level for a first-year CSE student.
Stack: Next.js + TypeScript + Tailwind (static export), MDX/JSON content, React Three Fiber + drei (3D), Framer Motion / SVG (2D), Monaco, Pyodide.
Hosting must stay free: Cloudflare Pages, Vercel, Netlify, or GitHub Pages. No paid backend. User data lives in `localStorage`.

## How we work

- Work in stages (see `docs/PLAN.md`, section 10). At the end of each stage: stop, summarise in plain English, explain how to run and test, list problems found, and wait for approval.
- Every file must be complete and runnable. No placeholders like "TODO: implement".
- Never invent facts, benchmarks, statistics, or limits. If unsure, say so.
- Never promise jobs, salaries, or packages anywhere on the site.
- Company-style practice: only honest, general descriptions. No claims about what a specific company asks.
- Write problem statements in our own words. Do not copy text from judge websites.

## Language rule (everything a student reads)

- Plain, simple English. Short sentences. Each sentence follows from the one before.
- No idioms, slang, or difficult words.
- Explain a technical word in one simple line the first time it appears, add it to `content/glossary.json`, and wrap it with `<T id="...">` so it gets a tooltip.
- The readability check (`scripts/check-readability.ts`) must pass.

## Lesson template (fixed order, enforced by the validator)

1. Real-life example 2. Simple definition 3. Why it exists and where it is used 4. Visual explanation
5. Step-by-step animation 6. Code in C, Java, Python (+ JS) with comments 7. Time and space complexity with reason
8. Common mistakes 9. Edge cases 10. Three to five interview patterns 11. Practice problems (easy, medium, hard)
12. Short quiz 13. Five-line summary

Every practice problem has: the "Think like a genius" walkthrough (restate, small examples and edge cases, brute force + cost, wasted work, pattern, improve, dry run, code, test, complexity), a 3-step hint ladder (direction, pattern, outline) before the full solution, "why not other approaches", and "how to spot this pattern next time".

## Visualiser rules

- One reusable engine: tracer (generator of `Step`s) → recorder → player → views and panels.
- Every step has a plain-English caption and a "what changed" note.
- Code highlight uses `@viz:<point>` markers in each language file. A tracer point missing in any language fails validation.
- 3D for stacks, queues, linked lists, trees, heaps, tries, graphs. 2D for arrays, strings, sorting, searching, hashing, DP tables, grids.
- Every 3D view is lazy-loaded and has a 2D fallback that reads the same `Scene`.
- Use the visual language in `docs/PLAN.md` section 5.6 (Okabe–Ito colours + shape + text label). Meaning must never depend on colour alone.

## Quality rules

- Every algorithm in C, Java, Python, and JS must be correct and tested.
- Each `tests.json` needs the six categories: normal, empty, single, duplicates, large, negative — or a written reason in `notApplicable`.
- `npm run check` runs content validation, readability, unit tests, and all language tests. It must fail if anything fails. Do not skip or weaken tests to make them pass.
- Keep code typed, organised, and commented in simple English.
- Keep `docs/CONTENT_CHECKLIST.md` updated for each new lesson.
- Accessibility: keyboard usable, visible focus, ARIA live captions, reduced-motion support, good contrast in both themes.
- Performance: lazy-load 3D, Monaco, and Pyodide. The site must work on slow connections and phones.

## Key commands

- `npm run dev` — local dev server (runs content checks first).
- `npm run check` — content check, readability, search index, typecheck, unit tests. Must pass.
- `npm run build` — check + static export to `out/` + `scripts/flatten-rsc.ts` (needed for Next 16 static hosting; do not remove).
- `npm run preview` — serve `out/` at http://localhost:4173.

## Technical decisions so far

- Next.js 16.4 (App Router, Turbopack), React 19, TypeScript 5.9 (not 7 — Next tooling expects the JS compiler API), Tailwind 4 (CSS-first config in `src/app/globals.css`, no tailwind.config file), Zod 4, next-mdx-remote 6 (`/rsc`).
- All saved data: one localStorage key `dsa-genius:v1` (`src/storage/schema.ts`). Change the shape only with a version bump + migration in `src/storage/store.ts`.
- Streak counts only meaningful actions (`update(..., { activity: true })`), not page visits.
- State colours: `src/lib/visualLanguage.ts` + CSS variables `--s-*` in globals.css. Light theme uses darker Okabe–Ito shades; a unit test enforces 3:1 contrast.
- `<T id>` is a server component that passes one definition to the client `TermTip`. The remark plugin `src/lib/glossaryLink.ts` auto-wraps the first use of each glossary term per MDX page.
- Roadmap days are generated from `content/roadmap/plans.json` by `src/lib/roadmap.ts` (every 7th day = revision; `tail` tasks take the last days of a phase).

- Lessons live in `content/lessons/<group>/<topic>/` (schema: `src/content/lessonSchema.ts`). Programs live in `code/<program-id>/` with `solution.c`, `Solution.java`, `solution.py`, `solution.js`, `tests.json`. Problems: `problems/<id>/problem.json` + `problems/<id>/code/` (same 5 files).
- Algorithm tests (`scripts/algo-tests/run.ts`) generate a driver per language from the program `signature`. Every written `expected` must agree with the TS reference in `scripts/algo-tests/references.ts`; large cases use seeded generators and the reference gives the answer. Each fast reference is checked against brute force in `tests/references.test.ts`.
- Tracers (`src/visualiser/tracers/`) must give the same result as the tested solutions (`tests/tracers.test.ts`). Every tracer point needs an `@viz:<point>` marker in all 4 files (validator enforces).
- Visualiser: record all steps first (max 5000), then play. 3D only for trees so far (`views3d/Tree3D.tsx`, lazy, with 2D fallback and error boundary). Labels in 3D use drei `Html` with `portal` — keep it (first label went missing without it).
- C conventions: `int[]` param → `(int* a, int aSize)`; `int[]` return → `int* f(..., int* returnSize)`, caller frees; `long` → `long long`. Java: `public class Solution` with static methods; `TreeNode` as a non-public class in the same file.
- Content `.js` files are ES modules (`export function ...`) because package.json has `"type": "module"`.
- Problem statements are original wording. The "empty array returns 0" rule for Kadane-style problems is a stated agreement, not a universal rule — keep saying so.

- Code runner (Stage 4): `src/runner/` (runner.ts, judge0.ts, combine.ts, starter.ts, types.ts) and plain-JS workers in `public/runner/` (python-worker.mjs, js-worker.mjs, js-harness.mjs). Workers are plain JS on purpose (no bundler surprises); js-harness.mjs is shared with tests/runner.test.ts.
- Pyodide + Monaco are self-hosted: `scripts/copy-vendor.ts` copies them to `public/vendor/` (gitignored). Monaco is loaded via `loader.config({ paths: { vs: "/vendor/monaco/vs" } })`.
- Drivers and codec live in `src/lib/algo/` (pure, browser-safe). `pythonDriver` options: inputText, resultFile, catchErrors (browser mode). `cDriver(sig, null)` leaves out the #include for one-file Judge0 runs.
- Judge0: no rate limits/CORS/terms are stated in its public docs (checked 2026-11-28) — never claim any. Off by default; key is never written to backup files.
- Saved student code: `data.code["<page>:<lang>"]`.

- Whole programs (Stage 5a): `"kind": "io"` in a program. Tests give `input: ["<stdin text>"]` and `expected: "<printed text>"`; references live in `IO_REFERENCES` (`scripts/algo-tests/references-foundations.ts`). Output is compared with `normaliseOutput` (trailing spaces and final blank lines ignored). Java io programs use `public class Solution` with `main`; the browser runner renames it to Main for Judge0. JS io programs must read input with `import { readFileSync } from "node:fs"` + `readFileSync(0, "utf8")` (the browser swaps that import).
- In Bash heredocs that run Python, backslash escapes get mangled. Use the Edit/Write tools for any text with a backslash (such as a newline escape or a regex).
- Foundations group is split: 5a (thinking, data storage, syntax, input/output) and 5b (loops, functions, memory, pointers-references) done; 5c complexity, recursion, maths.
- Glossary "stack" and "heap" each give both meanings (data structure and memory region), because the auto-tooltip cannot tell which one a page means.
- tests/runner.test.ts uses a 2-minute per-test timeout: it starts real compilers once per program, and the count keeps growing.

## Environment notes (Windows machine)

- Node 24, Python 3.11, Java 20 are installed. GCC 12.1 exists at `C:\msys64\mingw64\bin\gcc.exe` (not on PATH); the test runner finds it automatically.
- GitHub repo: https://github.com/ARAVINDH-1505/DSA-GENIUS (Stage 2 on `main`; each later stage on its own branch until the user approves).
- In the Bash tool, avoid heredocs that contain backticks or tricky quotes; use the Write tool for such files.
