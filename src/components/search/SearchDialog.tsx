"use client";
/**
 * The search pop-up. It uses the browser's <dialog> element, which keeps keyboard focus inside
 * and closes with the Escape key. Arrow keys move through results, and Enter opens one.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useSearch } from "./useSearch";
import { SearchResults } from "./SearchResults";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const state = useSearch(query, open, 12);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setTimeout(() => input.current?.focus(), 0);
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => setActive(-1), [query]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(state.hits.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === "Enter") {
      const hit = state.hits[active] ?? state.hits[0];
      if (hit) {
        e.preventDefault();
        onClose();
        router.push(hit.url);
      }
    }
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose(); // click on the dark area outside the box
      }}
      aria-label="Search"
      className="m-auto mt-[10vh] w-[min(42rem,calc(100vw-2rem))] rounded-2xl border border-line bg-card p-0 text-ink shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex items-center gap-2 border-b border-line px-4">
        <Search size={18} aria-hidden className="text-muted" />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search topics, words, and patterns"
          aria-label="Search topics, words, and patterns"
          aria-controls="search-dialog-results"
          aria-activedescendant={active >= 0 ? `search-dialog-results-${active}` : undefined}
          className="h-14 w-full bg-transparent text-base outline-none"
        />
        <button type="button" onClick={onClose} className="rounded-md border border-line px-2 py-1 text-xs text-muted">
          Esc
        </button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto">
        <SearchResults query={query} state={state} onPick={onClose} activeIndex={active} listId="search-dialog-results" />
      </div>
    </dialog>
  );
}
