/**
 * Search settings shared by the index builder (scripts/build-search-index.ts)
 * and the browser search box. Both must use the same options, or the saved index cannot be loaded.
 */
import type { Options } from "minisearch";

export type SearchDoc = {
  id: string;
  kind: "topic" | "group" | "term" | "pattern" | "page" | "problem";
  title: string;
  text: string;
  url: string;
  snippet: string;
};

export const SEARCH_INDEX_PATH = "/search-index.json";

export const searchOptions: Options<SearchDoc> = {
  fields: ["title", "text"],
  storeFields: ["kind", "title", "url", "snippet"],
  searchOptions: {
    boost: { title: 3 },
    prefix: true,
    fuzzy: 0.2,
  },
};

export const KIND_LABEL: Record<SearchDoc["kind"], string> = {
  topic: "Topic",
  group: "Group",
  term: "Glossary",
  pattern: "Pattern",
  page: "Page",
  problem: "Problem",
};
