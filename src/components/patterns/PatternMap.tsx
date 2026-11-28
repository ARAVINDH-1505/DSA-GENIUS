"use client";
/** The pattern map: problem clues on the left, the methods they suggest on the right. */
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Pattern } from "@/content/schema";

type TopicRef = { id: string; title: string; groupId: string };

export function PatternMap({ patterns, topics }: { patterns: Pattern[]; topics: TopicRef[] }) {
  const [filter, setFilter] = useState("");
  const byId = new Map(topics.map((t) => [t.id, t]));
  const q = filter.trim().toLowerCase();
  const shown = q
    ? patterns.filter((p) => [p.clue, p.why, ...p.techniques].some((s) => s.toLowerCase().includes(q)))
    : patterns;

  return (
    <div>
      <label htmlFor="pattern-filter" className="mt-6 block text-sm font-semibold text-muted">
        Filter by a word from your problem
      </label>
      <input
        id="pattern-filter"
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="For example: sorted, window, shortest, count"
        className="mt-1 h-11 w-full max-w-md rounded-xl border border-line bg-card px-3"
      />
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        Showing {shown.length} of {patterns.length} clues.
      </p>

      <ul className="mt-6 space-y-3">
        {shown.map((p) => (
          <li key={p.id} id={p.id} className="scroll-mt-24 rounded-2xl border border-line bg-card p-5 target:ring-2 target:ring-accent">
            <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-start">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">If the problem says</p>
                <p className="mt-1 font-semibold">{p.clue}</p>
              </div>
              <ArrowRight aria-hidden className="hidden text-accent md:block" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Think about</p>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {p.techniques.map((t) => (
                    <li key={t} className="rounded-lg bg-card-2 px-2.5 py-1 text-sm font-medium">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-3 text-muted">
              <span className="font-semibold text-ink">Why: </span>
              {p.why}
            </p>
            <p className="mt-2 flex flex-wrap gap-3 text-sm">
              {p.topics.map((id) => {
                const t = byId.get(id);
                return t ? (
                  <Link key={id} href={`/learn/${t.groupId}/#${id}`} className="text-accent underline underline-offset-2">
                    {t.title}
                  </Link>
                ) : null;
              })}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
