"use client";
/**
 * Draws a scene. Arrays always use 2D.
 * Trees use 3D when the device can handle it, and the 2D picture otherwise.
 * The 3D code is loaded only when the picture scrolls into view.
 */
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Box, Square } from "lucide-react";
import type { Scene, TreeScene } from "./core/types";
import { ArrayView } from "./views2d/ArrayView";
import { TreeLists, TreeView2D } from "./views2d/TreeView2D";
import { canDraw3D, check3D } from "@/lib/device";
import { useHydrated, useSaved } from "@/storage/useSaved";

const Tree3D = dynamic(() => import("./views3d/Tree3D"), {
  ssr: false,
  loading: () => <div className="flex h-[340px] items-center justify-center rounded-xl border border-line text-muted">Loading the 3D picture…</div>,
});

/** If the 3D picture crashes (for example, the graphics context is lost), show the 2D picture instead. */
class Fallback3D extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** True once the element has been on screen. Then it stays true. */
function useSeen<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const obs = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setSeen(true), { rootMargin: "200px" });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [seen]);
  return [ref, seen];
}

function TreeSceneView({ scene }: { scene: TreeScene }) {
  const hydrated = useHydrated();
  const setting = useSaved().settings.use3D;
  const [override, setOverride] = useState<"2d" | "3d" | null>(null);
  const [ref, seen] = useSeen<HTMLDivElement>();

  let want3D = false;
  let note = "";
  if (hydrated) {
    const auto = check3D();
    if (override === "3d" || (override === null && setting === "on")) {
      want3D = canDraw3D();
      if (!want3D) note = "This browser cannot draw 3D, so the 2D picture is shown.";
    } else if (override === "2d" || setting === "off") {
      want3D = false;
    } else {
      want3D = auto.ok;
      note = auto.ok ? "" : auto.reason;
    }
  }
  const show3D = want3D && seen;
  const flat = <TreeView2D scene={scene} />;

  return (
    <div ref={ref}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">{note}</p>
        <button
          type="button"
          onClick={() => setOverride(want3D ? "2d" : "3d")}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-card-2"
        >
          {want3D ? <Square size={14} aria-hidden /> : <Box size={14} aria-hidden />}
          {want3D ? "Show 2D picture" : "Show 3D picture"}
        </button>
      </div>
      {show3D ? (
        <Fallback3D fallback={flat}>
          <Tree3D scene={scene} />
          {/* The 3D canvas is hidden from screen readers, so describe the tree in words. */}
          <p className="sr-only">
            {scene.nodes.map((n) => `${n.value}${scene.marks[n.id] ? ` is ${scene.marks[n.id]}` : ""}`).join(", ")}
          </p>
        </Fallback3D>
      ) : (
        flat
      )}
      <TreeLists scene={scene} />
    </div>
  );
}

export function SceneView({ scene, compact }: { scene: Scene; compact?: boolean }) {
  if (scene.kind === "array") return <ArrayView scene={scene} compact={compact} />;
  return <TreeSceneView scene={scene} />;
}
