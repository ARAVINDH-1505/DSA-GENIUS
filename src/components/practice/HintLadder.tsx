"use client";
/**
 * The hint ladder. Hints open one at a time: direction, then pattern, then outline.
 * The full solution opens only after all three hints, or after the student confirms they want it now.
 */
import { useEffect, useState } from "react";
import { Eye, Lightbulb } from "lucide-react";
import { updateProblem } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";

const HINT_NAMES = ["Hint 1: the direction", "Hint 2: the pattern", "Hint 3: the outline"];

export function HintLadder({ problemId, hints, solution }: { problemId: string; hints: [string, string, string]; solution: React.ReactNode }) {
  const hydrated = useHydrated();
  const saved = useSaved().problems[problemId]?.hintsUsed ?? 0;
  const [open, setOpen] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // Hints the student opened before stay open when they come back.
  useEffect(() => {
    if (hydrated) setOpen((o) => Math.max(o, saved));
  }, [hydrated, saved]);

  const openNext = () => {
    const next = Math.min(3, open + 1);
    setOpen(next);
    update((d) => updateProblem(d, problemId, { hintsUsed: next }), { activity: true });
  };

  return (
    <div className="space-y-3">
      {hints.map((h, i) =>
        i < open ? (
          <div key={i} className="rounded-xl border border-line bg-card p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-accent-2">
              <Lightbulb size={16} aria-hidden /> {HINT_NAMES[i]}
            </p>
            <p className="mt-1">{h}</p>
          </div>
        ) : null,
      )}
      <div className="flex flex-wrap gap-2">
        {open < 3 && (
          <button type="button" onClick={openNext} className="inline-flex items-center gap-2 rounded-lg border border-accent px-4 py-2 font-semibold text-accent hover:bg-card-2">
            <Lightbulb size={16} aria-hidden /> Show {HINT_NAMES[open]!.split(":")[0]!.toLowerCase()}
          </button>
        )}
        {!showSolution && (
          <button
            type="button"
            onClick={() => (open >= 3 ? setShowSolution(true) : setConfirming(true))}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 font-semibold hover:bg-card-2"
          >
            <Eye size={16} aria-hidden /> Show the full solution
          </button>
        )}
      </div>
      {confirming && !showSolution && (
        <div role="alertdialog" aria-labelledby={`${problemId}-confirm`} className="rounded-xl border border-s-pointer p-4">
          <p id={`${problemId}-confirm`}>You have {3 - open} hint{3 - open === 1 ? "" : "s"} left. Trying with one more hint often helps more than reading the answer. Show the solution anyway?</p>
          <div className="mt-3 flex gap-2">
            <button type="button" autoFocus onClick={openNext} className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-on-accent">
              Give me the next hint
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSolution(true);
                setConfirming(false);
              }}
              className="rounded-lg border border-line px-3 py-2 text-sm"
            >
              Show the solution
            </button>
          </div>
        </div>
      )}
      {showSolution && <div className="pt-2">{solution}</div>}
    </div>
  );
}
