"use client";
/**
 * Side-by-side mode: a brute force method and an optimised method run on the same input.
 * One shared clock moves both forward. Each side shows its own live count of basic steps.
 * At the end, a bar chart compares the two counts.
 */
import { useMemo, useState } from "react";
import { record } from "./core/recorder";
import type { Step } from "./core/types";
import { usePlayer } from "./core/usePlayer";
import { getTracer } from "./registry";
import { InputBox } from "./InputBox";
import { Controls } from "./panels/Panels";
import { SceneView } from "./SceneView";
import { handlePlayerKeys } from "./Visualiser";
import { useSaved } from "@/storage/useSaved";

type Side = { tracer: string; label: string };

export function CompareVisualiser({ title, brute, optimal, defaultInput }: { title: string; brute: Side; optimal: Side; defaultInput: string }) {
  const speed = useSaved().settings.speed;
  const bDef = getTracer(brute.tracer)!;
  const oDef = getTracer(optimal.tracer)!;
  const [input, setInput] = useState(defaultInput);
  const [runId, setRunId] = useState(0);
  const b = useMemo(() => record(bDef, input), [bDef, input]);
  const o = useMemo(() => record(oDef, input), [oDef, input]);
  const error = !b.ok ? b.error : !o.ok ? o.error : null;

  return (
    <div className="rounded-2xl border border-line bg-bg p-3 sm:p-4" role="region" aria-label={title}>
      <InputBox
        label={bDef.inputLabel}
        help={`${bDef.inputHelp} Both methods use the same input.`}
        value={input}
        samples={bDef.samples}
        error={error}
        onRun={(t) => {
          setInput(t);
          setRunId((r) => r + 1);
        }}
      />
      {b.ok && o.ok && (
        <ComparePlayer key={`${input}-${runId}`} brute={{ ...brute, steps: b.steps, time: bDef.complexity.time }} optimal={{ ...optimal, steps: o.steps, time: oDef.complexity.time }} speed={speed} title={title} />
      )}
    </div>
  );
}

type SideData = Side & { steps: Step[]; time: string };

function ComparePlayer({ brute, optimal, speed, title }: { brute: SideData; optimal: SideData; speed: number; title: string }) {
  const total = Math.max(brute.steps.length, optimal.steps.length);
  const player = usePlayer(total, speed);
  const finalB = brute.steps.at(-1)!.ops;
  const finalO = optimal.steps.at(-1)!.ops;
  const bothDone = player.index >= total - 1;

  return (
    <div className="mt-3 space-y-3" onKeyDown={(e) => handlePlayerKeys(e, player)}>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {[brute, optimal].map((side) => {
          const i = Math.min(player.index, side.steps.length - 1);
          const step = side.steps[i]!;
          const finished = player.index >= side.steps.length - 1;
          return (
            <section key={side.tracer} className="min-w-0 rounded-xl border border-line bg-card p-3" aria-label={side.label}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold">{side.label}</h3>
                <span className="text-xs text-muted">Time {side.time}</span>
              </div>
              <div className="mt-2 overflow-x-auto">
                <SceneView scene={step.scene} compact />
              </div>
              <p className="mt-2 min-h-12 text-sm">{step.caption}</p>
              <p className="mt-2 flex items-center justify-between rounded-lg bg-card-2 px-3 py-2 text-sm">
                <span>Basic steps so far</span>
                <span className="text-xl font-bold tabular-nums">{step.ops}</span>
              </p>
              {finished && (
                <p className="mt-2 text-sm font-semibold text-s-done" role="status">
                  ✓ Finished in {side.steps.at(-1)!.ops} basic steps.
                </p>
              )}
            </section>
          );
        })}
      </div>
      <Controls player={player} total={total} label={title} />
      {bothDone && (
        <figure className="rounded-xl border border-line bg-card p-4" aria-label="Step count comparison">
          <figcaption className="mb-2 text-sm font-semibold">Basic steps on this input</figcaption>
          {[
            { label: brute.label, value: finalB },
            { label: optimal.label, value: finalO },
          ].map((row) => (
            <div key={row.label} className="mb-2 grid grid-cols-[minmax(0,12rem)_1fr_auto] items-center gap-2 text-sm">
              <span className="truncate">{row.label}</span>
              <div className="h-4 rounded bg-card-2">
                <div className="h-4 rounded bg-accent" style={{ width: `${(row.value / Math.max(finalB, finalO, 1)) * 100}%` }} />
              </div>
              <span className="tabular-nums font-semibold">{row.value}</span>
            </div>
          ))}
          <p className="mt-2 text-sm text-muted">
            {finalO < finalB
              ? `The optimised method used ${finalB - finalO} fewer basic steps here. The gap grows fast as the input gets longer.`
              : "On a very small input the two methods can be close. Try a longer input to see the gap grow."}
          </p>
        </figure>
      )}
    </div>
  );
}
