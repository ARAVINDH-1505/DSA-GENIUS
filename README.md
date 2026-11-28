# DSA Genius

A free website that teaches Data Structures and Algorithms (DSA) from zero to interview level, for first-year CSE students.

- Static site: plain HTML, CSS, and JavaScript. No server and no paid service.
- Progress, streaks, notes, bookmarks, quiz scores, and the mistake notebook are saved in the student's own browser.
- Content lives in the `content/` folder. You can add topics without changing code.

The full plan is in [docs/PLAN.md](docs/PLAN.md). The rules for contributors are in [CLAUDE.md](CLAUDE.md).

**Current stage: 5b (Foundations, part 2).** Ten full lessons exist: eight Foundations lessons (thinking about problems, data storage, C/Java/Python side by side, input and output, loops, functions, memory, pointers and references), Kadane's algorithm, and tree traversals. Students can write and run code on every practice problem and in the Playground.

## Running student code

| Language | Where it runs | Notes |
|---|---|---|
| Python | In the browser, with Pyodide (Python compiled to WebAssembly), in a Web Worker | The first run downloads about 13 MB (12.9 MiB measured for Pyodide 314.0.8). The browser then keeps it. Time limit 8 s. |
| JavaScript | In the browser, in a Web Worker | Time limit 5 s. |
| C and Java | Only on an optional Judge0 CE server | Off by default. The student turns it on in Settings and gives the server address (and a key, if the server needs one). The code is then sent to that server. |

- A run that goes over the time limit is stopped by ending its worker, so the page never freezes.
- Practice problems run the small test cases from `tests.json` in the browser. Large generated cases run only in `npm run check`.
- Pyodide and the Monaco editor are copied from `node_modules` into `public/vendor/` by `npm run vendor` (part of `dev` and `build`). They are served by this site, not by a CDN, and are not stored in git.
- On touch screens the editor is a simple text box, because Monaco works poorly on phones. Students can change this in Settings.
- About Judge0: its public documents (checked on 2026-11-28) do not state rate limits, CORS rules, or terms for the public server. The site does not promise any. It reads the language list at run time and picks C (GCC) and Java (OpenJDK) by name. You can self-host Judge0 CE with Docker on Linux (see its README).

---

## What you need

| Tool | Needed for | Notes |
|---|---|---|
| [Node.js](https://nodejs.org/) 20 or newer | Everything | Tested with Node 24. |
| Python 3.10+ | Python algorithm tests | Tested with 3.11. |
| A Java JDK | Java algorithm tests | Tested with Java 20. |
| GCC | C algorithm tests | On Windows, MSYS2's GCC works. The test runner also looks in `C:\msys64\{ucrt64,mingw64,clang64}\bin`, or you can set `ALGO_TESTS_GCC` to the full path of `gcc.exe`. |

If Python, Java, or GCC is missing on your computer, those tests are **skipped with a warning** locally. In GitHub Actions every language is required, so a missing tool fails the build there.

## Run it on your computer

```powershell
npm install
npm run dev
```

Open http://localhost:3000. Pages reload when you edit files.

`npm run dev` first runs the content checks and builds the search index. If you edit a file in `content/`, run `npm run content` again (or restart `npm run dev`).

## Test it

```powershell
npm run check
```

This runs, in order:

| Step | Command | What it checks |
|---|---|---|
| Content | `npm run validate` | Every content file matches its schema. Ids are unique and links are real. Lessons have the four prose headings in order. Every program has all four code files and a `tests.json` with all six test categories. Every animation step points to a code marker that exists in every language. |
| Readability | `npm run readability` | Student text, including every animation caption: average sentence ≤ 15 words, any sentence ≤ 25 words, grade level ≤ 8, no words from the hard-words list. |
| Search index | `npm run search-index` | Builds `public/search-index.json`. |
| Types | `npm run typecheck` | TypeScript finds no errors. |
| Unit tests | `npm run test` | Storage, streaks, quizzes, mistakes, backups, roadmap, tooltips, readability maths, colour contrast, reference answers against brute force, every animation against the tested answers, and the code runner: the browser's JavaScript and Python test paths on every solution, the one-file C and Java programs for Judge0 compiled with real gcc and javac, starter code, and the Judge0 client against a fake server. |
| Algorithm tests | `npm run test:algos` | Runs every solution in C, Java, Python, and JavaScript on normal, empty, single-item, duplicate, large, and negative inputs. |

If any step fails, the command fails.

Useful options for the algorithm tests:

```powershell
$env:ALGO_TESTS_ONLY = "kadane"; npm run test:algos
```

## Build the static site

```powershell
npm run build
```

This runs `npm run check`, builds the site into `out/`, and then runs `scripts/flatten-rsc.ts` (see "Known issues").

To view the built site:

```powershell
npm run preview
```

Open http://localhost:4173.

## Add or change content

| What | Where |
|---|---|
| Groups and topics | `content/groups.json` |
| Glossary words | `content/glossary.json` |
| Pattern map | `content/patterns.json` |
| Study plans | `content/roadmap/plans.json` |
| Home page text | `content/site.json` |
| Plain pages | `content/pages/<slug>.mdx` plus a small page file in `src/app/<slug>/page.tsx` |
| Lessons | `content/lessons/<group-id>/<topic-id>/` (see below) |

### Add a lesson

A lesson folder is named after its topic id in `groups.json`:

```
content/lessons/02-arrays-strings/kadane/
  lesson.json                  structured data: programs, complexity, mistakes, edge cases,
                               patterns, problems, quiz, summary, cheat sheet
  lesson.mdx                   four headings, in this order:
                               ## Real-life example / ## Simple definition / ## Why it exists / ## Visual explanation
  code/<program-id>/           solution.c, Solution.java, solution.py, solution.js, tests.json
  problems/<problem-id>/       problem.json, code/ (the same five files)
```

Steps:

1. Copy an existing lesson folder and change it. The schema is in `src/content/lessonSchema.ts`.
2. A program is either a function (the default) or a whole program that reads input and prints output (`"kind": "io"`). A function program declares its `signature` (types: `int`, `long`, `bool`, `int[]`, `tree`). The test runner uses it to call the function in every language.
3. Each program names a `reference` answer in `scripts/algo-tests/references.ts`. Add a new reference there, plus a slow brute-force check in `tests/references.test.ts`.
4. For an animation, write a tracer in `src/visualiser/tracers/` and add it to `src/visualiser/registry.ts`. Mark each step's line in every code file with a comment like `# @viz:extend` or `// @viz:extend`.
5. Run `npm run check` and fix every problem it reports.
6. Copy the per-lesson block in [docs/CONTENT_CHECKLIST.md](docs/CONTENT_CHECKLIST.md) and review the lesson by hand.

Writing rules: plain, simple English and short sentences. Add each technical word to the glossary. The first use of each glossary word on a page gets a tooltip by itself.

## Deploy for free

The site is a folder of static files (`out/`). Any static host can serve it. A full guide comes in the final stage.

**GitHub Pages (tests run before every deploy)**
1. In the repository, open Settings > Pages and set Source to "GitHub Actions".
2. Add repository variables `DEPLOY_TARGET` = `github-pages` and `BASE_PATH` = `/<repo-name>` (leave `BASE_PATH` out for a `<user>.github.io` repository).
3. Every push to `main` runs `.github/workflows/ci.yml`. It tests every language, builds, and deploys only if everything passes.

**Cloudflare Pages, Vercel, or Netlify**
Connect the repository. Build command: `npm run build`. Output folder: `out`. Set `NODE_VERSION` to `22` if asked.
Their build machines may not have Python, Java, or GCC. In that case those tests are skipped there with a warning, so rely on the GitHub Actions run as the real test gate.

## Project layout

```
content/            All teaching content (JSON, MDX, and code in four languages)
docs/               Plan, content checklist, deploy guide
scripts/            Content checks, readability, search index, local preview, post-build fix
scripts/algo-tests/ The multi-language test runner, drivers, generators, and reference answers
src/app/            Pages
src/components/     React components
src/content/        Schemas and loaders for content files
src/lib/            Helpers (roadmap, readability, tooltips, colours, search, highlighting)
src/storage/        Saved data: schema, safe load/save, export/import, React hook
src/visualiser/     The visualiser engine: core, tracers, 2D views, 3D views, panels
tests/              Unit tests (Vitest)
```

## Known issues

- **Next.js 16 page data file names.** The static export saves page data as `__next.<page>/__PAGE__.txt`, but the browser asks for `__next.<page>.__PAGE__.txt`. Without a fix, static hosts return 404 for these files and page changes become full page loads. `scripts/flatten-rsc.ts` copies each file to the name the browser asks for. It runs as part of `npm run build`.
- **3D labels.** The 3D tree uses its own container for node labels (drei `Html` with `portal`). Without it, the label of the first node was sometimes missing.
- **Data stays in one browser.** Clearing browser data deletes progress. Use Settings > "Make a backup file".
- **Telemetry.** Next.js collects anonymous build telemetry by default. Turn it off with `npx next telemetry disable`, or set `NEXT_TELEMETRY_DISABLED=1` (CI already does this).
