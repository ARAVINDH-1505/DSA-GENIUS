"use client";
/**
 * Loads the search index the first time it is needed, then searches it.
 * The index is a small JSON file made at build time, so search works with no server.
 */
import MiniSearch, { type SearchResult } from "minisearch";
import { useEffect, useState } from "react";
import { withBase } from "@/lib/basePath";
import { SEARCH_INDEX_PATH, searchOptions, type SearchDoc } from "@/lib/searchConfig";

let indexPromise: Promise<MiniSearch<SearchDoc>> | null = null;

function loadIndex(): Promise<MiniSearch<SearchDoc>> {
  if (!indexPromise) {
    indexPromise = fetch(withBase(SEARCH_INDEX_PATH))
      .then((r) => {
        if (!r.ok) throw new Error(`Search index returned ${r.status}`);
        return r.text();
      })
      .then((json) => MiniSearch.loadJSON<SearchDoc>(json, searchOptions))
      .catch((err) => {
        indexPromise = null; // Allow a retry later, for example after the connection comes back.
        throw err;
      });
  }
  return indexPromise;
}

export type Hit = Pick<SearchDoc, "id" | "kind" | "title" | "url" | "snippet">;

export type SearchState = { status: "idle" | "loading" | "ready" | "error"; hits: Hit[] };

export function useSearch(query: string, enabled: boolean, limit = 20): SearchState {
  const [index, setIndex] = useState<MiniSearch<SearchDoc> | null>(null);
  const [status, setStatus] = useState<SearchState["status"]>("idle");

  useEffect(() => {
    if (!enabled || index) return;
    let alive = true;
    setStatus("loading");
    loadIndex()
      .then((ix) => {
        if (!alive) return;
        setIndex(ix);
        setStatus("ready");
      })
      .catch(() => alive && setStatus("error"));
    return () => {
      alive = false;
    };
  }, [enabled, index]);

  const q = query.trim();
  const hits: Hit[] =
    index && q.length > 0
      ? index
          .search(q)
          .slice(0, limit)
          .map((r: SearchResult) => ({
            id: String(r.id),
            kind: r.kind as SearchDoc["kind"],
            title: r.title as string,
            url: r.url as string,
            snippet: r.snippet as string,
          }))
      : [];

  return { status, hits };
}
