"use client";
/**
 * Small panels around the animation: controls, caption, variables, call stack, and cost counter.
 */
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import type { Player } from "../core/usePlayer";
import { SPEEDS } from "../core/usePlayer";
import type { Step } from "../core/types";

// ---------- Controls ----------

export function Controls({ player, total, label }: { player: Player; total: number; label: string }) {
  const base = "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium disabled:opacity-40";
  const btn = `${base} border-line bg-card hover:bg-card-2`;
  const primary = `${base} min-w-24 border-accent bg-accent text-on-accent hover:opacity-90`;
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`${label} controls`}>
      <button type="button" className={btn} onClick={player.reset} disabled={player.atStart} aria-label="Reset to the first step" title="Reset (R)">
        <RotateCcw size={16} aria-hidden />
      </button>
      <button type="button" className={btn} onClick={player.prev} disabled={player.atStart} aria-label="Step back" title="Step back (←)">
        <SkipBack size={16} aria-hidden />
      </button>
      <button
        type="button"
        className={primary}
        onClick={player.toggle}
        aria-label={player.playing ? "Pause" : "Play"}
        title="Play or pause (Space)"
      >
        {player.playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        {player.playing ? "Pause" : player.atEnd ? "Replay" : "Play"}
      </button>
      <button type="button" className={btn} onClick={player.next} disabled={player.atEnd} aria-label="Step forward" title="Step forward (→)">
        <SkipForward size={16} aria-hidden />
      </button>
      <label className="ml-1 flex items-center gap-1.5 text-sm text-muted">
        Speed
        <select
          value={String(player.speed)}
          onChange={(e) => player.setSpeed(Number(e.target.value))}
          className="h-10 rounded-lg border border-line bg-card px-2 text-ink"
        >
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-w-48 flex-1 items-center gap-2 text-sm text-muted">
        <span className="whitespace-nowrap tabular-nums">
          Step {player.index + 1} of {total}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, total - 1)}
          value={player.index}
          onChange={(e) => player.seek(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
          aria-label="Jump to step"
        />
      </label>
    </div>
  );
}

// ---------- Caption ----------

export function Caption({ step }: { step: Step }) {
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      {/* Screen readers read each new caption. */}
      <p className="text-base font-medium text-ink" aria-live="polite">
        {step.caption}
      </p>
      <p className="mt-2 text-sm text-muted">
        <span className="font-semibold text-ink">What changed: </span>
        {step.changed}
      </p>
    </div>
  );
}

// ---------- Variables ----------

export function VariablesPanel({ step, prev }: { step: Step; prev?: Step }) {
  const before = new Map(prev?.vars.map((v) => [v.name, v.value]));
  return (
    <section className="rounded-xl border border-line bg-card p-3" aria-label="Variables">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Variables</h3>
      {step.vars.length === 0 ? (
        <p className="text-sm text-muted">No variables yet.</p>
      ) : (
        <table className="w-full text-sm">
          <tbody>
            {step.vars.map((v) => {
              const changed = prev !== undefined && before.get(v.name) !== v.value;
              return (
                <tr key={v.name} className="border-t border-line first:border-0">
                  <th scope="row" className="py-1 pr-2 text-left font-mono font-medium">
                    {v.name}
                  </th>
                  <td className="py-1 font-mono">
                    {v.value}
                    {changed && (
                      <span className="ml-2 rounded bg-[color-mix(in_srgb,var(--s-changed)_18%,transparent)] px-1.5 text-[11px] font-sans font-semibold text-ink">
                        ★ changed
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

// ---------- Call stack ----------

export function CallStackPanel({ step }: { step: Step }) {
  const frames = [...step.callStack].reverse(); // newest on top
  return (
    <section className="rounded-xl border border-line bg-card p-3" aria-label="Call stack">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Call stack (newest on top)</h3>
      {frames.length === 0 ? (
        <p className="text-sm text-muted">No calls are waiting.</p>
      ) : (
        <ol className="space-y-1">
          {frames.map((f, i) => (
            <li
              key={`${frames.length - i}-${f.fn}-${f.detail}`}
              className={`flex items-center justify-between rounded-md border px-2 py-1 font-mono text-sm ${i === 0 ? "border-s-pointer" : "border-line"}`}
            >
              <span>
                {f.fn}({f.detail})
              </span>
              {i === 0 && <span className="font-sans text-[11px] font-semibold text-muted">running now</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// ---------- Cost counter ----------

export function CostPanel({ step, complexity, spaceLabel }: { step: Step; complexity: { time: string; space: string }; spaceLabel: string }) {
  return (
    <section className="rounded-xl border border-line bg-card p-3" aria-label="Cost counter">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Cost so far</h3>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-muted">Basic steps</dt>
          <dd className="text-2xl font-bold tabular-nums">{step.ops}</dd>
          <dd className="text-xs text-muted">Time: {complexity.time}</dd>
        </div>
        <div>
          <dt className="text-muted">Extra memory</dt>
          <dd className="text-2xl font-bold tabular-nums">{step.space}</dd>
          <dd className="text-xs text-muted">
            {spaceLabel}. Space: {complexity.space}
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-[11px] text-muted">This is a teaching count of additions and comparisons, not real computer time.</p>
    </section>
  );
}
