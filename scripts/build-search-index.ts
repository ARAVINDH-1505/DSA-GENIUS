/**
 * Builds the search index into public/search-index.json.
 * The browser loads this file the first time the student searches.
 *
 * Run: npm run search-index
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import MiniSearch from "minisearch";
import { mdxToPlainText } from "../src/lib/readability";
import { searchOptions, type SearchDoc } from "../src/lib/searchConfig";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");
const OUT = path.join(ROOT, "public", "search-index.json");

const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, rel), "utf8"));

const docs: SearchDoc[] = [];

// Groups and topics
const groups = readJson("groups.json") as {
  groups: { id: string; title: string; short: string; topics: { id: string; title: string; short: string }[] }[];
};
for (const g of groups.groups) {
  docs.push({ id: `group:${g.id}`, kind: "group", title: g.title, text: g.short, url: `/learn/${g.id}/`, snippet: g.short });
  for (const t of g.topics) {
    docs.push({
      id: `topic:${t.id}`,
      kind: "topic",
      title: t.title,
      text: `${t.short} ${g.title}`,
      url: `/learn/${g.id}/#${t.id}`,
      snippet: t.short,
    });
  }
}

// Glossary
const glossary = readJson("glossary.json") as { terms: { id: string; term: string; aliases: string[]; short: string }[] };
for (const t of glossary.terms) {
  docs.push({
    id: `term:${t.id}`,
    kind: "term",
    title: t.term,
    text: `${t.aliases.join(" ")} ${t.short}`,
    url: `/glossary/#${t.id}`,
    snippet: t.short,
  });
}

// Patterns
const patterns = readJson("patterns.json") as { patterns: { id: string; clue: string; techniques: string[]; why: string }[] };
for (const p of patterns.patterns) {
  docs.push({
    id: `pattern:${p.id}`,
    kind: "pattern",
    title: p.clue,
    text: `${p.techniques.join(" ")} ${p.why}`,
    url: `/patterns/#${p.id}`,
    snippet: `Try: ${p.techniques.join(", ")}`,
  });
}

// MDX pages
const pagesDir = path.join(CONTENT, "pages");
for (const f of fs.readdirSync(pagesDir).filter((f) => f.endsWith(".mdx"))) {
  const slug = f.replace(/\.mdx$/, "");
  const source = fs.readFileSync(path.join(pagesDir, f), "utf8");
  const { data } = matter(source);
  docs.push({
    id: `page:${slug}`,
    kind: "page",
    title: String(data.title ?? slug),
    text: mdxToPlainText(source),
    url: `/${slug}/`,
    snippet: String(data.description ?? ""),
  });
}

const index = new MiniSearch<SearchDoc>(searchOptions);
index.addAll(docs);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(index));
console.log(`Search index built: ${docs.length} entries, ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB -> public/search-index.json`);
