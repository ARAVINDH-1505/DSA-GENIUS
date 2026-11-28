# DSA Genius — Stage 1 Plan

This is the full plan for the DSA Genius learning website.
Nothing in this file is code yet. It is the blueprint that every later stage follows.
Please review it and approve it (or ask for changes) before Stage 2 starts.

---

## 1. Goals in one paragraph

DSA Genius teaches Data Structures and Algorithms to a first-year CSE student, from zero to interview level.
It is a static website. It needs no server and no paid service.
The most important part is visual learning: every algorithm can be watched step by step, with a plain-English caption, the matching code line in C, Java, and Python, the changing variables, and a cost counter.
Every algorithm in every language is tested automatically, and the build fails if any test fails.
The site never promises jobs, salaries, or packages.

---

## 2. Tech stack (all free)

| Need | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | `output: "export"` gives plain HTML/CSS/JS files. I will use the latest stable version at Stage 2 and tell you which one. |
| Styling | Tailwind CSS | Dark and light theme with CSS variables. |
| Lesson content | MDX (prose) + JSON (structured data) | New topics are added as files. No code change is needed. |
| Content validation | Zod schemas + Node scripts | The build stops if a lesson is missing a section or has a broken link. |
| 2D animation | SVG + Framer Motion | Arrays, strings, sorting, searching, hashing, DP tables, grids. |
| 3D scenes | React Three Fiber + drei | Stacks, queues, linked lists, trees, heaps, tries, graphs. Lazy-loaded. |
| Code editor | Monaco Editor (`@monaco-editor/react`) | Lazy-loaded. On phones, a simple text area is used instead (see Problems). |
| Python in browser | Pyodide, in a Web Worker | Loaded only when the student presses Run. |
| JavaScript in browser | A Web Worker | Runs natively, with a time limit, so a bad loop cannot freeze the page. |
| C and Java | Read-only code with line highlight | Optional Judge0 CE adapter, switched off by default. |
| Search | MiniSearch with a prebuilt index | The index is built at build time and loaded on demand. |
| Saving progress | `localStorage`, versioned, with export/import | No backend. |
| Unit tests | Vitest | For the visualiser engine, storage, and tracers. |
| Algorithm tests | Custom runner for C, Java, Python, JS | Runs real compilers and interpreters. See section 6. |
| CI and gate | GitHub Actions (free for public repos) | Runs every test before deploy. |
| Hosting | Cloudflare Pages, Vercel, Netlify, or GitHub Pages | All have free plans for static sites. |

---

## 3. Folder structure

```
DSA GENIUS/
├─ CLAUDE.md                      Rules for every future session
├─ README.md                      How to run, test, add a topic, deploy (Stage 2)
├─ package.json
├─ next.config.mjs                Static export settings
├─ tailwind.config.ts
├─ tsconfig.json
├─ vitest.config.ts
├─ .github/workflows/
│  ├─ ci.yml                      Validate content + all tests on every push
│  └─ deploy.yml                  Deploy only after ci.yml passes
│
├─ docs/
│  ├─ PLAN.md                     This file
│  ├─ CONTENT_CHECKLIST.md        Review list for each lesson (you tick it)
│  ├─ VISUAL_LANGUAGE.md          Colours, shapes, labels used everywhere
│  └─ DEPLOY.md                   Free deployment guide (final stage)
│
├─ content/                       ALL teaching content lives here
│  ├─ groups.json                 The 11 groups in teaching order
│  ├─ glossary.json               Every technical word + one simple line
│  ├─ patterns.json               Pattern map: problem clue -> technique
│  ├─ roadmap/
│  │  ├─ plan-60.json
│  │  ├─ plan-90.json
│  │  └─ plan-180.json
│  ├─ interview/                  Mock interview sets, checklists, guidance
│  └─ lessons/
│     └─ 02-arrays-strings/
│        └─ kadane/
│           ├─ lesson.json        Structured data (see section 4)
│           ├─ lesson.mdx         Prose sections (see section 4)
│           ├─ code/
│           │  ├─ optimal.c       Each file has @viz markers (section 5.4)
│           │  ├─ Optimal.java
│           │  ├─ optimal.py
│           │  ├─ optimal.js
│           │  ├─ brute.c         Brute force, for side-by-side mode
│           │  ├─ Brute.java
│           │  ├─ brute.py
│           │  └─ brute.js
│           ├─ tests.json         Test cases for this lesson's code
│           └─ problems/
│              └─ best-circular-sum/
│                 ├─ problem.json Statement, hint ladder, walkthrough
│                 ├─ code/        solution.c / Solution.java / solution.py / solution.js
│                 └─ tests.json
│
├─ src/
│  ├─ app/                        Pages (Next.js App Router)
│  │  ├─ layout.tsx               Header, sidebar, theme, skip link
│  │  ├─ page.tsx                 Home
│  │  ├─ learn/[group]/[lesson]/page.tsx
│  │  ├─ practice/[problem]/page.tsx
│  │  ├─ roadmap/  glossary/  patterns/  search/
│  │  ├─ dashboard/  mistakes/  revision/  bookmarks/  notes/
│  │  ├─ interview/  interview/mock/  capstone/
│  │  └─ settings/                Theme, 3D on/off, Judge0, data export/import
│  ├─ components/
│  │  ├─ ui/                      Buttons, tabs, cards, dialog (accessible)
│  │  ├─ lesson/                  One component per template section
│  │  ├─ practice/                HintLadder, Walkthrough, Quiz
│  │  └─ glossary/Term.tsx        Hover/focus tooltip for a technical word
│  ├─ visualiser/                 The reusable engine (section 5)
│  │  ├─ core/                    types.ts, recorder.ts, usePlayer.ts, cost.ts
│  │  ├─ panels/                  Controls, Caption, CodePanel, Variables,
│  │  │                           CallStack, CostCounter, WhatChanged, InputBox
│  │  ├─ views2d/                 ArrayView, StringView, GridView, DPTableView,
│  │  │                           HashView + 2D fallbacks of every 3D view
│  │  ├─ views3d/                 Stack3D, Queue3D, List3D, Tree3D, Heap3D,
│  │  │                           Trie3D, Graph3D (lazy-loaded)
│  │  ├─ tracers/                 One file per algorithm (TypeScript generator)
│  │  ├─ compare/                 Side-by-side brute vs optimised
│  │  └─ registry.ts              Maps a tracer id to tracer + view + input parser
│  ├─ runner/
│  │  ├─ python.worker.ts         Pyodide in a Web Worker
│  │  ├─ js.worker.ts             JavaScript in a Web Worker
│  │  ├─ judge0.ts                Optional C/Java adapter (off by default)
│  │  └─ useRunner.ts             Time limit, output capture, stop button
│  ├─ storage/
│  │  ├─ schema.ts                Typed shape of saved data + version number
│  │  ├─ store.ts                 Safe read/write, migrations, export/import
│  │  └─ revision.ts              Spaced revision schedule
│  ├─ content/
│  │  ├─ schema.ts                Zod schemas for lesson.json, problem.json, tests.json
│  │  └─ load.ts                  Reads content at build time
│  └─ lib/                        Device check, keyboard shortcuts, helpers
│
├─ scripts/
│  ├─ validate-content.ts         Schema, section order, glossary, links, markers
│  ├─ check-readability.ts        Reading-level check for lesson text
│  ├─ resolve-markers.ts          @viz marker -> line number, per language
│  ├─ build-search-index.ts
│  └─ algo-tests/
│     ├─ run.ts                   Runs every tests.json in every language
│     ├─ drivers/                 Driver templates for C, Java, Python, JS
│     └─ generators.ts            Seeded large-input generators
│
├─ tests/                         Vitest unit tests
└─ public/                        Icons, fonts, static files
```

---

## 4. Lesson data format

Each lesson is one folder. It has two main files:

- `lesson.mdx` holds the long prose. It must use fixed section headings in a fixed order.
- `lesson.json` holds everything structured: code links, complexity, mistakes, quiz, problems, summary.

The validator checks both files. If a section is missing or out of order, the build stops.

### 4.1 The fixed lesson template (13 sections)

| # | Section | Where it lives |
|---|---|---|
| 1 | Real-life example | `lesson.mdx` → `## Real-life example` |
| 2 | Simple definition | `lesson.mdx` → `## Simple definition` |
| 3 | Why it exists and where it is used | `lesson.mdx` → `## Why it exists` |
| 4 | Visual explanation | `lesson.mdx` → `## Visual explanation` (can embed `<Figure>`) |
| 5 | Step-by-step animation | `lesson.json` → `visualiser` (rendered by the engine) |
| 6 | Code in C, Java, Python (+ JS) | `lesson.json` → `code` (files in `code/`) |
| 7 | Time and space complexity with reason | `lesson.json` → `complexity` |
| 8 | Common mistakes | `lesson.json` → `mistakes` |
| 9 | Edge cases | `lesson.json` → `edgeCases` |
| 10 | Interview patterns (3–5) | `lesson.json` → `patterns` |
| 11 | Practice problems (easy, medium, hard) | `lesson.json` → `problems` (folders in `problems/`) |
| 12 | Short quiz | `lesson.json` → `quiz` |
| 13 | Five-line summary | `lesson.json` → `summary` (exactly 5 strings) |

### 4.2 `lesson.json` shape (TypeScript view of the Zod schema)

```ts
type Lesson = {
  id: string;                    // "kadane" — unique across the site
  group: GroupId;                // "02-arrays-strings"
  order: number;                 // position inside the group
  title: string;                 // "Kadane's Algorithm"
  level: "basic" | "intermediate" | "advanced";
  prerequisites: string[];       // other lesson ids
  terms: string[];               // glossary ids used here (tooltip + check)
  estimatedMinutes?: number;     // optional; only if we measure it

  visualiser?: {
    tracer: string;              // "kadane" — id in src/visualiser/registry.ts
    view: ViewKind;              // "array" | "tree" | "graph" | ...
    defaultInput: string;        // "[-2, 1, -3, 4, -1, 2, 1, -5, 4]"
    inputHelp: string;           // "Type numbers separated by commas."
    compareWith?: string;        // "kadane-brute" — enables side-by-side mode
  };

  code: {
    optimal: { c: string; java: string; python: string; js: string }; // file paths
    brute?:  { c: string; java: string; python: string; js: string };
    signature: Signature;        // used by the test runner (section 6)
  };

  complexity: {
    time:  { best: string; average: string; worst: string; reason: string };
    space: { value: string; reason: string };
  };

  mistakes:  { mistake: string; fix: string }[];
  edgeCases: { input: string; why: string; expected: string }[];
  patterns:  { name: string; clue: string; example: string }[];   // 3 to 5
  problems:  { easy: string[]; medium: string[]; hard: string[] }; // problem ids
  quiz:      QuizQuestion[];     // 4 to 8 questions
  summary:   [string, string, string, string, string];
  cheatSheet: string[];          // short lines for the revision sheet
};

type QuizQuestion =
  | { kind: "mcq"; q: string; options: string[]; answer: number; why: string }
  | { kind: "predict-output"; q: string; code: string; answer: string; why: string }
  | { kind: "complexity"; q: string; answer: string; options: string[]; why: string };
```

### 4.3 `problem.json` shape (practice problems)

Every practice problem uses the "Think like a genius" method and a hint ladder.
Problem statements are written fresh for this site. They are not copied from any judge site.

```ts
type Problem = {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  lessonId: string;
  statement: string;             // Markdown
  examples: { input: string; output: string; explain: string }[];
  constraints: string[];
  clues: string[];               // feeds the pattern map ("sorted array", ...)

  hints: [string, string, string]; // 1: direction, 2: pattern, 3: outline
  walkthrough: {                 // "Think like a genius" — all 10 steps required
    restate: string;
    smallExamples: string[];
    edgeCases: string[];
    bruteForce: { idea: string; cost: string };
    wastedWork: string;
    pattern: string;
    improveSteps: string[];
    dryRun: { step: string; state: string }[];
    testPlan: string[];
    complexity: { time: string; space: string; reason: string };
  };
  whyNotOthers: { approach: string; reason: string }[];
  spotNextTime: string;
  code: { c: string; java: string; python: string; js: string };
  signature: Signature;
  followUps: string[];           // used by mock interview mode
};
```

### 4.4 `tests.json` shape

```ts
type TestFile = {
  cases: {
    name: string;
    category: "normal" | "empty" | "single" | "duplicates" | "large" | "negative";
    input: unknown[];            // one value per function argument
    expected?: unknown;          // required, except for generated "large" cases
    generate?: { gen: string; n: number; seed: number }; // large inputs
  }[];
  notApplicable?: { category: string; reason: string }[];
  // Example: gcd has no "empty" case. The reason must be written down.
};
```

The validator requires one case of each of the six categories, or a written reason in `notApplicable`.

### 4.5 Glossary entry

```json
{ "id": "index", "term": "index", "short": "The position number of an item in an array. It starts at 0.", "seeAlso": ["array"] }
```

In MDX, a term is written as `<T id="index">index</T>`.
A build step also wraps the first plain-text use of each listed term automatically.
Every `<T>` becomes a tooltip that opens on hover, on keyboard focus, and on tap.

---

## 5. Visualiser engine design

### 5.1 The big idea

The engine has three separate parts:

1. **Tracer** — a TypeScript generator that runs the algorithm on the input and yields one `Step` for each small action.
2. **Recorder + player** — collects all steps into a list first, then plays them. Because the list is stored, "step back" is just moving the index back.
3. **Views and panels** — draw the current step. The same step can be drawn in 3D or in a 2D fallback.

```
custom input ──► parser + limits ──► tracer (generator) ──► Step[] (recorded)
                                                              │
                         ┌────────────────── player (index, speed, play/pause) ─┐
                         ▼                ▼               ▼             ▼        ▼
                     View (2D/3D)     Caption       CodePanel      Variables  CallStack
                                     WhatChanged   (C/Java/Py)    CostCounter
```

### 5.2 The `Step` type

```ts
type Step = {
  point: string;               // abstract code point, e.g. "compare" (see 5.4)
  caption: string;             // "We compare 5 with 8 because the left side is smaller."
  changed: string;             // "best changed from 4 to 6."
  scene: Scene;                // what to draw: array cells, tree nodes, graph edges...
  marks: Mark[];               // which items are active / done / skipped (see 5.6)
  pointers: { name: string; at: number | string }[]; // i, j, left, right, slow, fast
  vars: Record<string, string | number | boolean>;
  callStack?: { fn: string; args: string; line?: string }[];
  cost: { ops: number; extraSpace: number; label?: string };
};
```

`Scene` is a tagged union, one shape per view kind (`array`, `grid`, `dp-table`, `string`, `hash`, `stack`, `queue`, `list`, `tree`, `heap`, `trie`, `graph`).
3D views and their 2D fallbacks read the same `Scene`, so they always show the same thing.

### 5.3 Player controls

- Play, pause, step forward, step back, reset, speed (0.25× to 4×), and a step slider.
- Keyboard: `Space` play/pause, `→` next, `←` back, `R` reset, `+`/`-` speed. Shortcuts work only when the visualiser has focus, so they never steal keys from the editor.
- The caption area is an ARIA live region, so a screen reader reads each caption.
- If the user prefers reduced motion, items move without animation, and captions still change.

### 5.4 Code sync for C, Java, and Python

Each code file marks important lines with a comment marker:

```python
for x in nums:
    current = max(x, current + x)   # @viz:extend
    best = max(best, current)       # @viz:update-best
```

```c
for (int i = 0; i < n; i++) {
    current = max(nums[i], current + nums[i]);   // @viz:extend
    best = max(best, current);                   // @viz:update-best
}
```

A build script reads the markers and makes a map like `{ python: { "extend": 3 }, c: { "extend": 2 } }`.
Then it removes the markers from the displayed code.
The tracer only says `point: "extend"`, so one tracer drives the highlight in all languages.
The validator fails the build if a tracer uses a point that is missing in any language file.

### 5.5 Cost counter

The tracer calls small helpers like `ops.compare()` and `ops.write()`.
The counter shows two live numbers:

- **Steps so far**: count of basic operations (comparisons, reads, writes) that the lesson chose to count.
- **Extra memory now**: count of extra cells, variables, or stack frames in use.

The screen states clearly that this is a teaching count, not real computer time.
The Big-O label for the algorithm is shown next to it.

### 5.6 Visual language (same everywhere)

Colours come from the Okabe–Ito palette, which was designed to be readable for common types of colour blindness.
Every state also has a shape or pattern and a text label, so colour is never the only signal.

| State | Colour | Shape / mark | Text label |
|---|---|---|---|
| Normal | Neutral grey | Plain rounded box | (none) |
| Comparing / looking at | Blue `#0072B2` | Thick outline | "comparing" |
| Pointer (i, j, left…) | Orange `#E69F00` | Arrow with the pointer name | "i", "left" |
| Changed / swapped / written | Vermillion `#D55E00` | Short pulse + small star | "changed" |
| Done / sorted / found | Bluish green `#009E73` | Check mark | "done" |
| Skipped / out of range | Grey, faded | Diagonal stripes | "skipped" |
| Visited (graphs, grids) | Sky blue `#56B4E9` | Small filled dot | "visited" |
| Special (pivot, root, min) | Reddish purple `#CC79A7` | Diamond badge | "pivot" |

I will check every colour for contrast against both the dark and light backgrounds in Stage 2, and adjust shades if needed.

### 5.7 Custom input box

- The student types data, for example `5, 3, 8, 1` or a tree as `[1, 2, 3, null, 4]`, or a graph as edges `0-1, 1-2`.
- Each tracer has its own parser. The parser gives a plain-English error, for example "Item 3 is not a number."
- Limits keep the page safe: for example at most 20 items for arrays (so the picture stays readable) and at most 5,000 recorded steps. If the limit is hit, the student is told why.
- Buttons for sample inputs: normal, sorted, reversed, duplicates, all negative, empty.

### 5.8 Side-by-side mode (brute force vs optimised)

- Two players run on the same input, side by side (stacked on phones).
- One shared clock moves both forward one step at a time.
- Each side has its own live step counter. When one side finishes, it shows "Finished in N steps" and waits.
- A small bar chart at the end shows both step counts.

### 5.9 3D, lazy loading, and the 2D fallback

- 3D views are loaded with dynamic import only when they scroll into view.
- Before loading, the engine checks the device: WebGL support, `prefers-reduced-motion`, data-saver mode, CPU core count, and (in Chromium browsers only) device memory.
- If the device looks weak, or WebGL fails, or the student turns 3D off in settings, the 2D fallback is used.
- The student can always switch between 3D and 2D with one button.
- 3D scenes support rotate, zoom, and reset camera. Every node also has a text label.

---

## 6. Testing plan (quality gate)

### 6.1 How one function is tested in four languages

Each lesson and problem declares a **signature**, for example:

```json
{ "name": "maxSubarraySum", "params": [{ "name": "nums", "type": "int[]" }], "returns": "long" }
```

Supported types: `int`, `long`, `double`, `bool`, `string`, `int[]`, `long[]`, `string[]`, `int[][]`, `char[]`, plus a few structure types (`ListNode`, `TreeNode`, `Graph`) that are encoded as arrays.

From the signature, the test runner **generates a driver** in each language. The driver reads the input in a simple line format, calls the student-visible function, and prints the answer in a fixed format. So the solution files contain only clean, readable code.

### 6.2 What runs

| Check | Tool |
|---|---|
| Every solution in C | `gcc -std=c11 -O2 -Wall -Werror` (+ `-fsanitize=address,undefined` in CI on Linux) |
| Every solution in Java | `javac` + `java` |
| Every solution in Python | `python` (3.10 or newer) |
| Every solution in JS | `node` |
| Every tracer | Vitest: the tracer's final answer must equal the expected answer |
| Large inputs | Seeded generator; expected value from a trusted reference, and all 4 languages must agree |
| Content | Zod schemas, section order, 6 test categories, glossary ids, markers |
| Reading level | `check-readability.ts` (see 6.3) |

`npm run check` runs all of these. If any test fails, the command fails, so CI fails and nothing deploys.

### 6.3 Reading-level check

- It reads lesson prose, captions, hints, and quiz text. It skips code and glossary terms.
- It reports average sentence length and the Flesch–Kincaid grade level.
- Proposed limits: average sentence length at most 15 words, any sentence at most 25 words, grade level at most 8.
- It also flags words from a "hard words" list (idioms and difficult words), with a simpler suggestion.

Honest note: reading-level formulas are rough guides. They count syllables and sentence length. They cannot tell whether an explanation makes sense. So the content checklist still needs a human review.

---

## 7. Saving data in the browser

All data is saved under one `localStorage` key with a version number, for example `dsa-genius:v1`.

```ts
type SavedData = {
  version: 1;
  progress: Record<LessonId, { status: "not-started" | "reading" | "done"; quizBest?: number; updatedAt: string }>;
  problems: Record<ProblemId, { status: "tried" | "solved"; hintsUsed: number; attempts: number }>;
  streak: { current: number; longest: number; lastActiveDay: string }; // local date
  activityDays: string[];      // for the dashboard calendar
  notes: Record<LessonId, string>;
  bookmarks: string[];
  mistakes: { id: string; source: string; question: string; yourAnswer: string; correct: string; savedAt: string; nextReview: string; box: number }[];
  revision: Record<LessonId, { box: number; nextReview: string }>;
  badges: { id: string; earnedAt: string }[];
  settings: { theme: "system" | "light" | "dark"; use3D: "auto" | "on" | "off"; speed: number; judge0: { enabled: boolean; url: string } };
};
```

- Reads are validated. If saved data is broken, the site keeps a backup copy and starts fresh instead of crashing.
- Export to a JSON file and import from it, so a student can move to another device.
- Spaced revision uses simple boxes: review after 1, 3, 7, 14, then 30 days. A correct review moves the item up one box. A wrong review moves it back to box 1. This is a simple, common schedule, not a scientific promise.
- Badges reward steady habits only: for example "7 days of practice", "10 revisions done", "Used all three hints and then solved it". No badge rewards speed.

---

## 8. Code runner (Stage 4)

- **Python**: Pyodide loads in a Web Worker the first time the student presses Run. Output and errors are shown. A Stop button and a time limit end the worker if code runs too long.
- **JavaScript**: runs in a separate Web Worker with a time limit. It never runs on the main page.
- **C and Java**: shown as correct, read-only code with line highlight by default.
- **Judge0 CE adapter**: off by default. The student must turn it on in Settings and give a server address. The screen explains: code is sent to that server, public servers have rate limits, and a request may fail. Before Stage 4 I will check the current terms and limits of public Judge0 CE servers. I will not state any limit number until I have checked it.

---

## 9. Pages and features map

| Area | Pages / features | Stage |
|---|---|---|
| Base | Home, sidebar navigation, theme, search, glossary, settings, progress saving | 2 |
| Learn | Lesson page with the 13-section template | 3 onward |
| Visualiser | Engine, panels, 2D views, 3D views, compare mode | 3 (grows each stage) |
| Practice | Problem page with hint ladder, walkthrough, editor, run | 3–4 |
| Pattern map | Clue → technique table, linked to lessons and problems | 2 (shell), filled in 5–15 |
| Mistake notebook | Saved wrong answers, returned for review | 3 (saving), 17 (full page) |
| Roadmap | 60 / 90 / 180-day plans, day by day | 2 (shell), 16 (full plans) |
| Interview | Mock mode with clock + complexity follow-up, explain-aloud checklist, communication guide, company-style section, problem lists | 16 |
| Revision | Spaced reminders, cheat sheets, daily problem | 17 |
| Dashboard | Progress, streak calendar, badges | 17 |
| Capstone | Final mixed test | 16 |

---

## 10. Stage list

Each stage ends with: a plain-English summary, how to run and test it, the problems found, and a stop for your approval.

| Stage | What gets built |
|---|---|
| **1** | This plan + `CLAUDE.md`. (Now.) |
| **2** | Base site: Next.js static export, layout, navigation, theme, search, glossary + tooltips, roadmap shell, settings, progress saving with export/import, content loader + validator, readability check, README, CI file. |
| **3** | Visualiser engine: recorder, player, all panels, code sync, custom input, cost counter, compare mode, 2D array view, 3D tree view with 2D fallback. Multi-language test runner. Two full demo lessons: **Kadane's algorithm** (array, with brute-force compare) and **Binary tree traversals** (tree, 3D, with call stack). |
| **4** | Code runner: Monaco (with phone fallback), Pyodide worker, JS worker, time limits, Judge0 CE adapter (off by default). |
| **5** | Group 1 — Foundations. |
| **6** | Group 2 — Arrays and strings. |
| **7** | Group 3 — Searching and sorting. |
| **8** | Group 4 — Hashing. |
| **9** | Group 5 — Linked lists. |
| **10** | Group 6 — Stacks, queues, deques. |
| **11** | Group 7 — Trees (may split into 11a and 11b because it is large). |
| **12** | Group 8 — Graphs (may split into 12a and 12b). |
| **13** | Group 9 — Techniques + "choose the right pattern" guide. |
| **14** | Group 10 — Dynamic programming (may split into 14a and 14b). |
| **15** | Group 11 — Advanced and interview-level topics. |
| **16** | Interview mode: roadmaps (60/90/180 days), topic and pattern lists, timed mock interview, explain-aloud checklist, communication guide, company-style section, capstone test. |
| **17** | Dashboard, badges, spaced revision, cheat sheets, daily problem, full mistake notebook. |
| **18** | Performance, accessibility, and mobile checks (Lighthouse, keyboard-only pass, screen reader pass, slow-network test), offline caching, free deployment guide. |

### 10.1 Topic list per group (each goes basic → advanced)

1. **Foundations**: how to think about problems; how a computer stores data; C, Java, Python syntax side by side; input and output; loops; functions; memory; pointers and references; time and space complexity and Big-O with real examples; recursion; maths for DSA (modulo, gcd, primes, combinations).
2. **Arrays and strings**: traversal; prefix sums; two pointers; sliding window; Kadane's algorithm; matrix problems; string handling; KMP; rolling hash.
3. **Searching and sorting**: linear search; binary search; binary search on the answer; bubble, selection, insertion, merge, quick, heap, counting, radix sort; which sort to use when.
4. **Hashing**: hash maps and sets; collisions; frequency counting; common interview patterns.
5. **Linked lists**: singly; doubly; circular; fast and slow pointers; reversal; cycle detection; merging; LRU cache.
6. **Stacks, queues, deques**: basics; monotonic stack; monotonic queue; expression evaluation; design problems.
7. **Trees**: binary trees; all traversals; BST; AVL and red-black (concept level); heaps and priority queues; tries; segment trees; Fenwick trees; lowest common ancestor; tree DP.
8. **Graphs**: representation; BFS; DFS; connected components; cycle detection; topological sort; Dijkstra; Bellman–Ford; Floyd–Warshall; Prim; Kruskal; union-find; bridges; strongly connected components.
9. **Techniques**: greedy; divide and conquer; backtracking; bit manipulation; intervals; choose-the-right-pattern guide.
10. **Dynamic programming**: overlapping subproblems; memoisation; tabulation; 1D; 2D; knapsack; subsequences; strings; grids; partitions; trees; bitmask; finding the state and transition.
11. **Advanced**: amortised analysis; basic NP ideas; design problems; common code-writing traps in C, Java, and Python.

---

## 11. Problems and open questions found in Stage 1

1. **No C compiler on this computer.** `node` 24, `python` 3.11, and `javac`/`java` 20 are installed, but `gcc` is not. The rule "fail the build if any test fails" needs a C compiler. Options: (a) install a free GCC for Windows (for example WinLibs or MSYS2), or (b) run C tests only in GitHub Actions, where Linux has GCC. I recommend (a) plus CI.
2. **Free hosts may not have compilers.** I am not sure that the build machines of Cloudflare Pages, Vercel, or Netlify include GCC and a JDK. So the full test gate should run in GitHub Actions, and deployment should happen from the same workflow only after tests pass. This needs a GitHub repository. This folder is not a git repository yet.
3. **Monaco on phones.** Monaco is known to work poorly on mobile browsers. On touch devices the site will use a plain, accessible text area with the same Run button.
4. **Pyodide is large.** It is several megabytes. It will load only when the student presses Run, and the browser will cache it. I will measure the real size in Stage 4 instead of guessing.
5. **Judge0 public servers.** Their terms and rate limits can change. I will check them at Stage 4 and write only what I can confirm.
6. **Reading-level formulas are rough.** They help, but they cannot replace your review.
7. **Local storage limits.** Data is per browser and per device, and clearing browser data deletes it. Export/import reduces this risk.
8. **Reminders without a backend.** A static site cannot send a reminder while it is closed. Reminders will show when the student opens the site. I can also offer an optional calendar file (`.ics`) that the student adds to their own calendar app.
9. **Size of the work.** There are roughly 110–130 lessons, and each needs code in four languages, tests, a quiz, and problems. Large groups may be split into two stages so that each stage stays reviewable.
10. **GitHub Pages detail.** If you host on GitHub Pages under a project URL, the site needs a base path setting. I will make this one setting in `next.config.mjs`.
11. **Problem statements.** I will write every problem in my own words. I will not copy problem text from judge websites.

### Questions for you

- Which C compiler option do you want: install GCC on this computer, or CI only?
- Which host do you want as the main one for the deployment guide (I suggest Cloudflare Pages or GitHub Pages)?
- Do you want me to run `git init` in this folder at Stage 2?
- Are the proposed reading-level limits (sentence ≤ 15 words on average, grade ≤ 8) good for you?

---

## 12. Changes made during Stage 2

These small changes differ from the plan above. They do not change the overall design.

- **One plans file.** The three study plans live in one file, `content/roadmap/plans.json`, not three files. The day-by-day list is generated from phases by `src/lib/roadmap.ts`.
- **No `tailwind.config.ts`.** Tailwind CSS 4 is configured inside `src/app/globals.css`.
- **Topic count.** The topic list has 97 topics in 11 groups, not the rough 110–130 estimated in Stage 1. Some topics (for example "Tree traversals") cover several sub-lessons, so the final lesson count may still grow.
- **Home page text** lives in `content/site.json`, so the readability check covers it.
- **New post-build step** `scripts/flatten-rsc.ts`, needed because of how Next.js 16 names page data files in a static export (see README, "Known issues").
- **Lesson schema** is added in Stage 3, together with the first real lessons, so it is tested on real data from the start.

## 13. Changes made during Stage 3

- **Test files sit inside each code folder** (`code/<program-id>/tests.json`, and `problems/<id>/code/tests.json`), so every program keeps its code and tests together.
- **Expected answers are double-checked.** Every written expected answer must match a separate TypeScript reference answer, and each reference is checked against a slow brute-force version on thousands of random small inputs.
- **The animations are tested too.** Each tracer must give the same result as the tested solutions on every small test case.
- **One lesson can have several animations** (shown as tabs). The tree lesson has four: preorder, inorder, postorder, level order.
- **JavaScript is the fourth language** in every program, because the in-browser runner (Stage 4) can run it natively.
- **GCC was already on this computer** (MSYS2, not on the PATH). The test runner finds it, so all four languages are tested locally and in CI.
- **Tables in MDX** need the `remark-gfm` plugin, which was added.

## 14. Changes made during Stage 4

- **Pyodide and Monaco are self-hosted.** They are copied from npm into the built site, instead of loading from a CDN. This keeps versions fixed and avoids a third-party request for students.
- **Workers are plain JavaScript files** in `public/runner/`. The bundler is not involved, which keeps them simple and reliable on every static host.
- **Judge0 facts.** The official Judge0 docs (checked on 2026-11-28) do not state rate limits, CORS rules, or terms for the public server. So the site states none. It picks language ids at run time and checks for the result repeatedly, because the docs advise against `wait=true`.
- **Playground page** added, for free-form Python and JavaScript (and C or Java through a server).

## 15. Changes made during Stage 5a

- **Group 1 is split into three parts** (5a, 5b, 5c), because each lesson needs a tested program in four languages, an animation, a quiz, and three practice problems.
- **Whole programs.** Lessons can now include programs that read input and print output (`"kind": "io"`). Tests give the input text and the expected printed text. The browser runs them once per test case.
- **Lesson tables scroll sideways** on small screens instead of widening the page.

## 16. Changes made during Stage 5b

- **Two-meaning glossary words.** "stack" and "heap" now explain both meanings (data structure and part of memory), because a tooltip cannot tell which one a sentence means.
- **Code blocks in lesson text** now have their own scroll box and background, so they never widen the page on phones.
- **Runner tests** got a longer time limit per test, because they start a real compiler for every program and there are now 45 programs.
