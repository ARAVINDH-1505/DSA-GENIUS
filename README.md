# DSA Genius

A free website that teaches Data Structures and Algorithms (DSA) from zero to interview level, for first-year CSE students.

- Static site: plain HTML, CSS, and JavaScript. No server and no paid service.
- Progress, streaks, notes, and bookmarks are saved in the student's own browser.
- Content lives in the `content/` folder. You can add topics without changing code.

The full plan is in [docs/PLAN.md](docs/PLAN.md). The rules for contributors are in [CLAUDE.md](CLAUDE.md).

**Current stage: 2 (base site).** Lessons, the visualiser, and the code runner arrive in later stages.

---

## What you need

- [Node.js](https://nodejs.org/) version 20 or newer (tested with Node 24).
- Later stages also need Python 3.10+, a Java JDK, and a C compiler (GCC) for the algorithm tests.

## Run it on your computer

```powershell
npm install
npm run dev
```

Open http://localhost:3000. Pages reload when you edit files.

`npm run dev` first runs the content checks and builds the search index. If you edit a JSON or MDX file in `content/`, run `npm run content` again (or restart `npm run dev`) to rebuild the search index.

## Test it

```powershell
npm run check
```

This runs, in order:

| Step | Command | What it checks |
|---|---|---|
| Content | `npm run validate` | Every content file matches its schema; ids are unique; links point to real items; every topic gets a roadmap day. |
| Readability | `npm run readability` | Student text: average sentence ≤ 15 words, any sentence ≤ 25 words, grade level ≤ 8, no words from the hard-words list. |
| Search index | `npm run search-index` | Builds `public/search-index.json`. |
| Types | `npm run typecheck` | TypeScript finds no errors. |
| Unit tests | `npm run test` | Storage, streaks, backup files, roadmap, glossary tooltips, readability maths, colour contrast. |

If any step fails, the command fails.

## Build the static site

```powershell
npm run build
```

This runs `npm run check`, then builds the site into the `out/` folder, then runs `scripts/flatten-rsc.ts` (see "Known issues").

To view the built site:

```powershell
npm run preview
```

Open http://localhost:4173.

## Add or change content

| What | File |
|---|---|
| Groups and topics | `content/groups.json` |
| Glossary words | `content/glossary.json` |
| Pattern map | `content/patterns.json` |
| Study plans | `content/roadmap/plans.json` |
| Home page text | `content/site.json` |
| Plain pages (like "How to use this site") | `content/pages/<slug>.mdx` plus a small page file in `src/app/<slug>/page.tsx` |

Rules:

1. Write in plain, simple English. Short sentences. No idioms.
2. When you use a technical word, add it to `content/glossary.json` first. In MDX, the first use of each glossary word on a page gets a tooltip by itself. You can also write `<T id="array">arrays</T>` by hand.
3. Run `npm run check`. Fix every problem it reports.
4. Tick the matching boxes in [docs/CONTENT_CHECKLIST.md](docs/CONTENT_CHECKLIST.md).

Full lessons (with code, animation, quiz, and practice problems) use a folder format that arrives in Stage 3. It is described in [docs/PLAN.md](docs/PLAN.md), section 4.

## Deploy for free

The site is a folder of static files (`out/`). Any static host can serve it.
A full step-by-step guide comes in the final stage. The short version:

**Cloudflare Pages (main choice)**
1. Push this project to a GitHub repository.
2. In the Cloudflare dashboard, create a Pages project and connect the repository.
3. Build command: `npm run build`. Output folder: `out`. Set the environment variable `NODE_VERSION` to `22`.

**GitHub Pages**
1. Push to GitHub. In the repository, open Settings > Pages and set Source to "GitHub Actions".
2. Add repository variables `DEPLOY_TARGET` = `github-pages` and `BASE_PATH` = `/<repo-name>` (leave `BASE_PATH` out for a `<user>.github.io` repository).
3. Every push to `main` runs `.github/workflows/ci.yml`, which tests, builds, and deploys.

**Vercel or Netlify**
Connect the repository. Build command: `npm run build`. Output folder: `out`.

## Project layout

```
content/        All teaching content (JSON + MDX)
docs/           Plan, content checklist, deploy guide
scripts/        Content checks, readability, search index, local preview, post-build fix
src/app/        Pages
src/components/ React components
src/content/    Zod schemas for content files
src/lib/        Helpers (roadmap, readability, glossary tooltips, colours, search)
src/storage/    Saved data: schema, safe load/save, export/import, React hook
tests/          Unit tests (Vitest)
```

## Known issues

- **Next.js 16 page data file names.** The static export saves page data as `__next.<page>/__PAGE__.txt`, but the browser asks for `__next.<page>.__PAGE__.txt`. Without a fix, static hosts return 404 for these files and page changes become full page loads. `scripts/flatten-rsc.ts` copies each file to the name the browser asks for. It runs as part of `npm run build`.
- **Data stays in one browser.** Clearing browser data deletes progress. Use Settings > "Make a backup file".
- **Telemetry.** Next.js collects anonymous build telemetry by default. Turn it off with `npx next telemetry disable`, or set `NEXT_TELEMETRY_DISABLED=1` (CI already does this).
