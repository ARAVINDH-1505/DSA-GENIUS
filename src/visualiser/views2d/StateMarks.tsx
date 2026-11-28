/**
 * Shared drawing pieces for the visual language: colour + shape + text label.
 * Meaning never depends on colour alone.
 */
import type { VisualState } from "@/lib/visualLanguage";
import { VISUAL_STATES } from "@/lib/visualLanguage";

export const stateColor = (s: VisualState) => `var(--s-${s})`;

/** A small badge drawn at (x, y): check mark, star, diamond, or dot, depending on the state. */
export function StateBadge({ state, x, y }: { state: VisualState; x: number; y: number }) {
  const c = stateColor(state);
  switch (state) {
    case "done":
      return (
        <g transform={`translate(${x} ${y})`} aria-hidden>
          <circle r="8" fill={c} />
          <path d="M-4 0 L-1 3 L4 -3" stroke="var(--card)" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    case "changed":
      return (
        <g transform={`translate(${x} ${y})`} aria-hidden>
          <path d="M0 -8 L2.4 -2.5 L8 -2.5 L3.5 1 L5 7 L0 3.5 L-5 7 L-3.5 1 L-8 -2.5 L-2.4 -2.5 Z" fill={c} />
        </g>
      );
    case "special":
      return (
        <g transform={`translate(${x} ${y})`} aria-hidden>
          <path d="M0 -8 L8 0 L0 8 L-8 0 Z" fill={c} />
        </g>
      );
    case "visited":
      return <circle cx={x} cy={y} r="5" fill={c} aria-hidden />;
    default:
      return null;
  }
}

/** SVG pattern for "skipped" items: diagonal stripes. Put once inside each <svg>. */
export function SkippedPattern({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="var(--card-2)" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="var(--s-skipped)" strokeWidth="2" opacity="0.5" />
      </pattern>
    </defs>
  );
}

/** The legend: every state with its colour, shape, and label. */
export function Legend({ states }: { states: VisualState[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-label="Legend">
      {states.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden>
            {s === "skipped" ? (
              <rect x="-7" y="-7" width="14" height="14" rx="3" fill="var(--card-2)" stroke={stateColor(s)} strokeDasharray="2 2" />
            ) : s === "compare" ? (
              <rect x="-7" y="-7" width="14" height="14" rx="3" fill="none" stroke={stateColor(s)} strokeWidth="3" />
            ) : s === "pointer" ? (
              <path d="M0 -7 L6 3 L-6 3 Z" fill={stateColor(s)} />
            ) : s === "normal" ? (
              <rect x="-7" y="-7" width="14" height="14" rx="3" fill="var(--card-2)" stroke={stateColor(s)} />
            ) : (
              <StateBadge state={s} x={0} y={0} />
            )}
          </svg>
          <span>
            {VISUAL_STATES[s].label} <span className="opacity-70">({VISUAL_STATES[s].shape})</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
