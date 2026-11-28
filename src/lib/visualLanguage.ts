/**
 * The visual language used across the whole site.
 * Each state has a colour, a shape, and a text label, so meaning never depends on colour alone.
 *
 * Colours start from the Okabe-Ito palette, which was designed to be readable with common
 * colour blindness. Some shades are darker in the light theme and brighter in the dark theme,
 * so every colour reaches at least 3:1 contrast against the background (tested in tests/).
 */

export type VisualState = "normal" | "compare" | "pointer" | "changed" | "done" | "skipped" | "visited" | "special";

export type StateStyle = {
  label: string;
  shape: string; // a plain-English name for the shape or mark, used in the legend
  light: string;
  dark: string;
};

export const VISUAL_STATES: Record<VisualState, StateStyle> = {
  normal: { label: "normal", shape: "plain box", light: "#64748B", dark: "#94A3B8" },
  compare: { label: "comparing", shape: "thick outline", light: "#0072B2", dark: "#3D9BE0" },
  pointer: { label: "pointer", shape: "arrow with a name", light: "#A86A00", dark: "#E69F00" },
  changed: { label: "changed", shape: "pulse and star", light: "#B84F00", dark: "#D55E00" },
  done: { label: "done", shape: "check mark", light: "#007A5A", dark: "#009E73" },
  skipped: { label: "skipped", shape: "faded with stripes", light: "#64748B", dark: "#94A3B8" },
  visited: { label: "visited", shape: "small dot", light: "#2B7FB8", dark: "#56B4E9" },
  special: { label: "pivot / root", shape: "diamond badge", light: "#A8507F", dark: "#CC79A7" },
};

/** Page and card backgrounds of each theme. Keep in sync with globals.css. */
export const BACKGROUNDS = {
  light: ["#F8FAFC", "#FFFFFF"],
  dark: ["#0B1120", "#111A2E"],
} as const;

// ---------- Contrast (WCAG 2 formula) ----------

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
