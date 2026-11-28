"use client";
/** The full glossary with a filter box and A–Z jump links. */
import { useMemo, useState } from "react";
import type { GlossaryTerm } from "@/content/schema";

export function GlossaryList({ terms }: { terms: GlossaryTerm[] }) {
  const [filter, setFilter] = useState("");
  const sorted = useMemo(() => [...terms].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" })), [terms]);
  const byId = useMemo(() => new Map(terms.map((t) => [t.id, t])), [terms]);

  const q = filter.trim().toLowerCase();
  const shown = q
    ? sorted.filter((t) => [t.term, ...t.aliases, t.short].some((s) => s.toLowerCase().includes(q)))
    : sorted;
  const letters = [...new Set(sorted.map((t) => t.term[0]!.toUpperCase()))];

  return (
    <div>
      <label htmlFor="glossary-filter" className="mt-6 block text-sm font-semibold text-muted">
        Filter words
      </label>
      <input
        id="glossary-filter"
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="For example: array, heap, recursion"
        className="mt-1 h-11 w-full max-w-md rounded-xl border border-line bg-card px-3"
      />
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        Showing {shown.length} of {terms.length} words.
      </p>

      {!q && (
        <nav aria-label="Jump to letter" className="mt-4 flex flex-wrap gap-1">
          {letters.map((l) => (
            <a key={l} href={`#letter-${l}`} className="rounded-md border border-line px-2 py-1 text-sm hover:border-accent">
              {l}
            </a>
          ))}
        </nav>
      )}

      <dl className="mt-6 divide-y divide-line rounded-2xl border border-line bg-card">
        {shown.map((t, i) => {
          const letter = t.term[0]!.toUpperCase();
          const firstOfLetter = !q && (i === 0 || shown[i - 1]!.term[0]!.toUpperCase() !== letter);
          return (
            <div
              key={t.id}
              id={t.id}
              className="scroll-mt-24 p-4 target:bg-card-2"
            >
              {firstOfLetter && <span id={`letter-${letter}`} className="block scroll-mt-24" />}
              <dt className="font-semibold">
                {t.term}
                {t.aliases.length > 0 && <span className="ml-2 text-sm font-normal text-muted">also: {t.aliases.join(", ")}</span>}
              </dt>
              <dd className="mt-1 text-ink">{t.short}</dd>
              {t.seeAlso.length > 0 && (
                <dd className="mt-1 text-sm text-muted">
                  See also:{" "}
                  {t.seeAlso.map((id, k) => (
                    <span key={id}>
                      {k > 0 && ", "}
                      <a href={`#${id}`} className="text-accent underline underline-offset-2" onClick={() => setFilter("")}>
                        {byId.get(id)?.term ?? id}
                      </a>
                    </span>
                  ))}
                </dd>
              )}
            </div>
          );
        })}
      </dl>
    </div>
  );
}
