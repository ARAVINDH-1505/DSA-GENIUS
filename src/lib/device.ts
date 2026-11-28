"use client";
/**
 * Decides whether this device should show 3D scenes.
 * 3D needs WebGL and some processing power. On weak devices, slow data plans,
 * or with reduced motion turned on, the 2D picture is used instead.
 */

type NavigatorExtras = Navigator & {
  deviceMemory?: number; // Chromium browsers only
  connection?: { saveData?: boolean };
};

export type Check3D = { ok: boolean; reason: string };

let cached: Check3D | null = null;

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Checks the device once and remembers the answer. */
export function check3D(): Check3D {
  if (cached) return cached;
  if (typeof window === "undefined") return { ok: false, reason: "Not in a browser." };
  const nav = navigator as NavigatorExtras;

  if (!hasWebGL()) cached = { ok: false, reason: "This browser cannot draw 3D (WebGL is not available)." };
  else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) cached = { ok: false, reason: "Reduced motion is on, so the 2D picture is used." };
  else if (nav.connection?.saveData) cached = { ok: false, reason: "Data saver is on, so the lighter 2D picture is used." };
  else if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2) cached = { ok: false, reason: "This device has few processor cores, so the 2D picture is used." };
  else if (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) cached = { ok: false, reason: "This device has little memory, so the 2D picture is used." };
  else cached = { ok: true, reason: "" };
  return cached;
}

/** True if WebGL exists at all. Used when the student chooses "Always 3D". */
export function canDraw3D(): boolean {
  return typeof window !== "undefined" && hasWebGL();
}
