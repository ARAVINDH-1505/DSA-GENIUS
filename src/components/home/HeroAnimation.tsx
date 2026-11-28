"use client";
/**
 * A small animated preview on the home page: bubble sort on six numbers.
 * Each step shows a caption, like the real visualiser will.
 * It has a pause button, and it does not move at all when reduced motion is on.
 */
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Bar = { id: number; value: number };
type Frame = { bars: Bar[]; compare: [number, number] | null; sortedFrom: number; caption: string };

/** Records every step of bubble sort, so the preview can play them in order. */
function bubbleSortFrames(values: number[]): Frame[] {
  const bars: Bar[] = values.map((value, id) => ({ id, value }));
  const frames: Frame[] = [];
  const n = bars.length;
  let sortedFrom = n;
  frames.push({ bars: [...bars], compare: null, sortedFrom, caption: "We start with six numbers in random order." });
  for (let end = n - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      const a = bars[i]!;
      const b = bars[i + 1]!;
      if (a.value > b.value) {
        frames.push({ bars: [...bars], compare: [i, i + 1], sortedFrom, caption: `We compare ${a.value} with ${b.value}. ${a.value} is bigger, so we swap them.` });
        bars[i] = b;
        bars[i + 1] = a;
      } else {
        frames.push({ bars: [...bars], compare: [i, i + 1], sortedFrom, caption: `We compare ${a.value} with ${b.value}. They are in order, so we leave them.` });
      }
    }
    sortedFrom = end;
    frames.push({ bars: [...bars], compare: null, sortedFrom, caption: `${bars[end]!.value} is now in its final place.` });
  }
  sortedFrom = 0;
  frames.push({ bars: [...bars], compare: null, sortedFrom, caption: "All numbers are sorted. Now try it yourself in the lessons." });
  return frames;
}

const VALUES = [5, 2, 8, 1, 9, 3];
const MAX = Math.max(...VALUES);

export function HeroAnimation() {
  const frames = useMemo(() => bubbleSortFrames(VALUES), []);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || reduce) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % frames.length), index === frames.length - 1 ? 2500 : 1100);
    return () => clearTimeout(t);
  }, [index, playing, reduce, frames.length]);

  // With reduced motion, show the final sorted picture with no movement.
  const frame = reduce ? frames[frames.length - 1]! : frames[index]!;

  return (
    <figure className="rounded-2xl border border-line bg-card p-5 shadow-sm" aria-label="Preview: bubble sort animation">
      <div className="flex h-48 items-end justify-center gap-3" aria-hidden>
        {frame.bars.map((bar, pos) => {
          const comparing = frame.compare?.includes(pos) ?? false;
          const done = pos >= frame.sortedFrom;
          const color = comparing ? "var(--s-compare)" : done ? "var(--s-done)" : "var(--s-normal)";
          return (
            <motion.div
              key={bar.id}
              layout={!reduce}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="flex w-10 flex-col items-center gap-1"
            >
              <span className="h-4 text-[10px] font-semibold uppercase text-muted">
                {comparing ? "compare" : done ? "✓" : ""}
              </span>
              <div
                className="flex w-full items-start justify-center rounded-t-lg pt-1 text-sm font-bold text-on-accent"
                style={{
                  height: `${(bar.value / MAX) * 140 + 16}px`,
                  background: color,
                  outline: comparing ? "3px solid var(--text)" : "none",
                  outlineOffset: 2,
                }}
              >
                {bar.value}
              </div>
            </motion.div>
          );
        })}
      </div>
      <figcaption className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          disabled={!!reduce}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line hover:bg-card-2 disabled:opacity-50"
          aria-label={playing ? "Pause the preview" : "Play the preview"}
        >
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </button>
        <p className="text-sm text-ink">
          {reduce ? "Animation is off because reduced motion is on. The numbers are shown sorted." : frame.caption}
        </p>
      </figcaption>
    </figure>
  );
}
