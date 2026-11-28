"use client";
/** A list of search results. Shared by the search dialog and the search page. */
import Link from "next/link";
import { KIND_LABEL } from "@/lib/searchConfig";
import type { Hit, SearchState } from "./useSearch";

type Props = {
  query: string;
  state: SearchState;
  onPick?: () => void;
  activeIndex?: number;
  listId?: string;
};

export function SearchResults({ query, state, onPick, activeIndex = -1, listId }: Props) {
  if (state.status === "loading") return <p className="p-4 text-sm text-muted">Loading the search index…</p>;
  if (state.status === "error")
    return <p className="p-4 text-sm text-muted">Search could not load. Check your connection and try again.</p>;
  if (query.trim() === "") return <p className="p-4 text-sm text-muted">Type a word, such as “array” or “sorted”.</p>;
  if (state.hits.length === 0) return <p className="p-4 text-sm text-muted">No results for “{query}”. Try a shorter word.</p>;

  return (
    <ul id={listId} role="listbox" aria-label="Search results" className="divide-y divide-line">
      {state.hits.map((hit: Hit, i) => (
        <li key={hit.id} role="option" aria-selected={i === activeIndex} id={`${listId ?? "res"}-${i}`}>
          <Link
            href={hit.url}
            onClick={onPick}
            className={`block px-4 py-3 hover:bg-card-2 ${i === activeIndex ? "bg-card-2" : ""}`}
          >
            <span className="mr-2 rounded bg-card-2 px-1.5 py-0.5 text-xs font-medium text-muted">{KIND_LABEL[hit.kind]}</span>
            <span className="font-medium text-ink">{hit.title}</span>
            <span className="mt-0.5 block text-sm text-muted">{hit.snippet}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
