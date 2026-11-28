"use client";
/** Saves or removes a bookmark for a page. The pressed state is announced to screen readers. */
import { Bookmark, BookmarkCheck } from "lucide-react";
import { update, useHydrated, useSaved } from "@/storage/useSaved";
import { toggleBookmark } from "@/storage/store";

export function BookmarkButton({ id, title, href }: { id: string; title: string; href: string }) {
  const hydrated = useHydrated();
  const saved = useSaved().bookmarks.some((b) => b.id === id);
  const on = hydrated && saved;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => update((d) => toggleBookmark(d, { id, title, href }))}
      className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm font-medium hover:bg-card-2 aria-pressed:border-accent"
    >
      {on ? <BookmarkCheck size={16} aria-hidden className="text-accent" /> : <Bookmark size={16} aria-hidden />}
      {on ? "Bookmarked" : "Bookmark"}
    </button>
  );
}
