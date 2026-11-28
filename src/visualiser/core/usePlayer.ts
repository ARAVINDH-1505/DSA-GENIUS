"use client";
/**
 * The player: an index into the list of steps, plus play, pause, speed, and step controls.
 */
import { useCallback, useEffect, useState } from "react";

/** Time per step at normal speed (1×), in milliseconds. */
export const BASE_STEP_MS = 1100;
export const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 4] as const;

export type Player = {
  index: number;
  playing: boolean;
  speed: number;
  atStart: boolean;
  atEnd: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  seek: (i: number) => void;
  setSpeed: (s: number) => void;
};

export function usePlayer(length: number, initialSpeed = 1): Player {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);
  const last = Math.max(0, length - 1);

  // A recording of a different length starts again from the first step.
  // (The visualiser also remounts the player with a new key for each new input.)
  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [length]);

  // Advance one step at a time while playing.
  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setIndex((i) => Math.min(last, i + 1)), BASE_STEP_MS / speed);
    return () => clearTimeout(t);
  }, [playing, index, last, speed]);

  const play = useCallback(() => {
    setIndex((i) => (i >= last ? 0 : i)); // at the end, Play starts again from the beginning
    setPlaying(true);
  }, [last]);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => (playing ? pause() : play()), [playing, pause, play]);
  const next = useCallback(() => {
    setPlaying(false);
    setIndex((i) => Math.min(last, i + 1));
  }, [last]);
  const prev = useCallback(() => {
    setPlaying(false);
    setIndex((i) => Math.max(0, i - 1));
  }, []);
  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);
  const seek = useCallback(
    (i: number) => {
      setPlaying(false);
      setIndex(Math.max(0, Math.min(last, i)));
    },
    [last],
  );

  return {
    index: Math.min(index, last),
    playing,
    speed,
    atStart: index <= 0,
    atEnd: index >= last,
    play,
    pause,
    toggle,
    next,
    prev,
    reset,
    seek,
    setSpeed,
  };
}
