"use client";
/**
 * 2D view of an array: one box per item, with its index, state badge, pointers, and ranges.
 * Boxes move smoothly between steps unless reduced motion is on.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import type { ArrayScene } from "../core/types";
import { VISUAL_STATES } from "@/lib/visualLanguage";
import { SkippedPattern, StateBadge, stateColor } from "./StateMarks";

const CELL = 56;
const GAP = 8;
const PAD = 12;

export function ArrayView({ scene, compact = false }: { scene: ArrayScene; compact?: boolean }) {
  const reduce = useReducedMotion();
  const patternId = useId().replace(/:/g, "");
  const n = scene.values.length;
  const rangeRows = scene.ranges.length;
  const top = PAD + rangeRows * 26 + 18; // space for range brackets and state labels
  const width = Math.max(1, n) * (CELL + GAP) - GAP + PAD * 2;
  const height = top + CELL + 24 + (scene.pointers.length ? 40 : 0) + PAD;
  const x = (i: number) => PAD + i * (CELL + GAP);

  if (n === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-line text-muted">
        The array is empty.
      </div>
    );
  }

  // Describe the picture in words for screen readers.
  const description = `Array of ${n} items: ${scene.values
    .map((v, i) => `${v}${scene.marks[i] && scene.marks[i] !== "normal" ? ` (${VISUAL_STATES[scene.marks[i]!].label})` : ""}`)
    .join(", ")}.`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto block h-auto w-full"
      // On narrow screens the picture keeps at least 75% of its size and scrolls sideways,
      // so numbers never become too small to read.
      style={{ maxWidth: compact ? width : Math.max(width, 320), minWidth: Math.round(width * 0.75), maxHeight: compact ? 220 : 300 }}
      role="img"
      aria-label={description}
    >
      <SkippedPattern id={patternId} />

      {/* Range brackets above the boxes, one row each. */}
      {scene.ranges.map((r, row) => {
        const y = PAD + row * 26 + 10;
        const x1 = x(r.from);
        const x2 = x(r.to) + CELL;
        return (
          <g key={`${r.label}-${row}`}>
            <path d={`M${x1} ${y + 8} V${y} H${x2} V${y + 8}`} fill="none" stroke={stateColor(r.state)} strokeWidth="2.5" />
            <text x={(x1 + x2) / 2} y={y - 3} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">
              {r.label}
            </text>
          </g>
        );
      })}

      {scene.values.map((v, i) => {
        const state = scene.marks[i] ?? "normal";
        const color = stateColor(state);
        const isSkipped = state === "skipped";
        return (
          <motion.g
            key={i}
            initial={false}
            animate={{ x: x(i), y: top }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
          >
            <rect
              width={CELL}
              height={CELL}
              rx="10"
              fill={isSkipped ? `url(#${patternId})` : state === "normal" ? "var(--card-2)" : `color-mix(in srgb, ${color} 18%, var(--card))`}
              stroke={color}
              strokeWidth={state === "compare" ? 4 : state === "normal" ? 1.5 : 2.5}
              opacity={isSkipped ? 0.65 : 1}
            />
            <text x={CELL / 2} y={CELL / 2 + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--text)">
              {v}
            </text>
            {/* Text label for the state, so colour is not the only signal. */}
            {state !== "normal" && (
              <text x={CELL / 2} y={-5} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--muted)">
                {VISUAL_STATES[state].label}
              </text>
            )}
            <StateBadge state={state} x={CELL - 4} y={4} />
            <text x={CELL / 2} y={CELL + 16} textAnchor="middle" fontSize="11" fill="var(--muted)">
              {i}
            </text>
          </motion.g>
        );
      })}

      {/* Pointers: an arrow and a name under the box. Several pointers on one box stack up. */}
      {scene.pointers.map((p, k) => {
        const sameBefore = scene.pointers.slice(0, k).filter((q) => q.index === p.index).length;
        const cx = x(p.index) + CELL / 2;
        const y = top + CELL + 24 + sameBefore * 18;
        return (
          <motion.g
            key={p.name}
            initial={false}
            animate={{ x: cx, y }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
          >
            <path d="M0 0 L6 9 L-6 9 Z" fill="var(--s-pointer)" />
            <text y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">
              {p.name}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
