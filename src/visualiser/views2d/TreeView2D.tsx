"use client";
/**
 * 2D view of a binary tree (also the fallback for the 3D view).
 * Each node shows its value, a state badge, and a text label for its state.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import type { TreeScene } from "../core/types";
import { VISUAL_STATES } from "@/lib/visualLanguage";
import { layoutTree } from "./treeLayout";
import { SkippedPattern, StateBadge, stateColor } from "./StateMarks";

const COL = 52;
const ROW = 76;
const R = 21;
const PAD = 30;

export function TreeView2D({ scene }: { scene: TreeScene }) {
  const reduce = useReducedMotion();
  const patternId = useId().replace(/:/g, "");
  const { placed, cols, depth } = layoutTree(scene.nodes, scene.root);

  if (scene.root === null) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-line text-muted">
        The tree is empty.
      </div>
    );
  }

  const width = cols * COL + PAD * 2;
  const height = depth * ROW + PAD * 2;
  const pos = (id: number) => {
    const p = placed.get(id)!;
    return { x: PAD + p.col * COL + COL / 2, y: PAD + p.depth * ROW + R };
  };

  const description = `Binary tree with ${scene.nodes.length} nodes. ${scene.nodes
    .filter((n) => scene.marks[n.id] && scene.marks[n.id] !== "normal")
    .map((n) => `${n.value} is ${VISUAL_STATES[scene.marks[n.id]!].label}`)
    .join(". ")}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block h-auto w-full" style={{ maxWidth: Math.max(width, 280), maxHeight: 380 }} role="img" aria-label={description}>
      <SkippedPattern id={patternId} />
      {scene.nodes.map((n) =>
        [n.left, n.right].map((child) => {
          if (child === null) return null;
          const a = pos(n.id);
          const b = pos(child);
          return <line key={`${n.id}-${child}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--border)" strokeWidth="2.5" />;
        }),
      )}
      {scene.nodes.map((n) => {
        const { x, y } = pos(n.id);
        const state = scene.marks[n.id] ?? "normal";
        const color = stateColor(state);
        const pointer = scene.pointers.find((p) => p.id === n.id);
        return (
          <motion.g key={n.id} initial={false} animate={{ x, y }} transition={reduce ? { duration: 0 } : { duration: 0.3 }}>
            <circle
              r={state === "compare" ? R + 2 : R}
              fill={state === "skipped" ? `url(#${patternId})` : state === "normal" ? "var(--card-2)" : `color-mix(in srgb, ${color} 20%, var(--card))`}
              stroke={color}
              strokeWidth={state === "compare" ? 4 : state === "normal" ? 1.5 : 2.5}
            />
            <text y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text)">
              {n.value}
            </text>
            <StateBadge state={state} x={R - 3} y={-R + 3} />
            {state !== "normal" && (
              <text y={R + 14} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--muted)">
                {VISUAL_STATES[state].label}
              </text>
            )}
            {pointer && (
              <g transform={`translate(${-R - 6} 0)`}>
                <path d="M0 0 L-9 -6 L-9 6 Z" fill="var(--s-pointer)" />
                <text x="-12" y="4" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)">
                  {pointer.name}
                </text>
              </g>
            )}
          </motion.g>
        );
      })}
    </svg>
  );
}

/** Lists shown under a tree, like the answer and the queue. Shared by 2D and 3D views. */
export function TreeLists({ scene }: { scene: TreeScene }) {
  return (
    <div className="mt-3 space-y-2">
      {scene.lists.map((l) => (
        <div key={l.label} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="w-36 shrink-0 font-semibold">{l.label}:</span>
          {l.values.length === 0 ? (
            <span className="text-muted">empty</span>
          ) : (
            <ol className="flex flex-wrap gap-1.5">
              {l.values.map((v, i) => (
                <li key={i} className="rounded-md border border-line bg-card-2 px-2 py-0.5 font-mono text-sm">
                  {v}
                </li>
              ))}
            </ol>
          )}
        </div>
      ))}
    </div>
  );
}
