import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "@/components/search/SearchPage";

export const metadata: Metadata = {
  title: "Search",
  description: "Search every topic, glossary word, and pattern on DSA Genius.",
};

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Search</h1>
      <p className="mt-2 text-muted">Search works in your browser. It does not send your words to any server.</p>
      {/* The search box reads ?q= from the address, which needs Suspense in a static export. */}
      <Suspense fallback={<p className="mt-6 text-muted">Loading search…</p>}>
        <SearchPage />
      </Suspense>
    </div>
  );
}
