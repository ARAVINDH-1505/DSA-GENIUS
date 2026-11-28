"use client";
/** The full search page. The query is kept in the address (?q=...), so a search can be shared or bookmarked. */
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSearch } from "./useSearch";
import { SearchResults } from "./SearchResults";

export function SearchPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const state = useSearch(query, true, 50);

  // Keep the address in step with the box, without adding history entries for each key press.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      router.replace(q ? `/search/?q=${encodeURIComponent(q)}` : "/search/", { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [query, router]);

  return (
    <div>
      <label htmlFor="search-page-input" className="mt-6 block text-sm font-semibold text-muted">
        Search
      </label>
      <input
        id="search-page-input"
        type="search"
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search topics, words, and patterns"
        className="mt-1 h-12 w-full rounded-xl border border-line bg-card px-4 text-base"
      />
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        <SearchResults query={query} state={state} listId="search-page-results" />
      </div>
    </div>
  );
}
