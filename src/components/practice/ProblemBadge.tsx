"use client";
/** A small label that shows the student's progress on a practice problem. */
import { useHydrated, useSaved } from "@/storage/useSaved";

export function ProblemBadge({ problemId }: { problemId: string }) {
  const hydrated = useHydrated();
  const p = useSaved().problems[problemId];
  if (!hydrated || !p) return <span className="text-xs text-muted">Not tried yet</span>;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === "solved" ? "bg-s-done text-on-accent" : "bg-card-2 text-muted"}`}>
      {p.status === "solved" ? "✓ Solved" : "Tried"}
      {p.hintsUsed > 0 ? ` · ${p.hintsUsed} hint${p.hintsUsed === 1 ? "" : "s"}` : ""}
    </span>
  );
}
