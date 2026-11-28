"use client";
/** Buttons to record progress on a problem: "I tried it" and "I solved it". */
import { CheckCircle2, PencilLine } from "lucide-react";
import { updateProblem } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";

export function ProblemActions({ problemId }: { problemId: string }) {
  const hydrated = useHydrated();
  const p = useSaved().problems[problemId];
  const solved = hydrated && p?.status === "solved";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => update((d) => updateProblem(d, problemId, { status: "tried", attempt: true }), { activity: true })}
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm font-medium hover:bg-card-2"
      >
        <PencilLine size={16} aria-hidden /> I tried it
      </button>
      <button
        type="button"
        aria-pressed={solved}
        onClick={() => update((d) => updateProblem(d, problemId, { status: "solved", attempt: true }), { activity: true })}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-card-2 ${solved ? "border-s-done" : "border-line bg-card"}`}
      >
        <CheckCircle2 size={16} aria-hidden className={solved ? "text-s-done" : ""} /> {solved ? "Solved" : "I solved it"}
      </button>
      {hydrated && p && (
        <span className="text-sm text-muted">
          Attempts: {p.attempts} · Hints used: {p.hintsUsed}
        </span>
      )}
    </div>
  );
}
