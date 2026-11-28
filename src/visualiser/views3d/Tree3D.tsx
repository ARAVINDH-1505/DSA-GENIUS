"use client";
/**
 * 3D view of a binary tree. The student can rotate and zoom with the mouse, touch, or the buttons.
 * Every node has a text label (value + state), so meaning never depends on colour alone.
 * Shapes add a second signal: done = ring, pivot/root = diamond, comparing = larger with an outline shell.
 *
 * This file is loaded only when needed (dynamic import), because 3D code is large.
 */
import { Html, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Quaternion, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { VisualState } from "@/lib/visualLanguage";
import { VISUAL_STATES } from "@/lib/visualLanguage";
import type { TreeScene } from "../core/types";
import { layoutTree } from "../views2d/treeLayout";

const STATES: VisualState[] = ["normal", "compare", "pointer", "changed", "done", "skipped", "visited", "special"];

/** Reads the state colours from CSS, and reads them again when the theme changes. */
function useStateColors(): Record<VisualState, string> {
  const read = () => {
    const css = getComputedStyle(document.documentElement);
    return Object.fromEntries(STATES.map((s) => [s, css.getPropertyValue(`--s-${s}`).trim() || "#888888"])) as Record<VisualState, string>;
  };
  const [colors, setColors] = useState<Record<VisualState, string>>(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setColors(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return colors;
}

const X_GAP = 1.4;
const Y_GAP = 1.8;

function Edge({ from, to }: { from: Vector3; to: Vector3 }) {
  const { mid, length, quaternion } = useMemo(() => {
    const dir = new Vector3().subVectors(to, from);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize());
    return { mid: new Vector3().addVectors(from, to).multiplyScalar(0.5), length: dir.length(), quaternion: q };
  }, [from, to]);
  return (
    <mesh position={mid} quaternion={quaternion}>
      <cylinderGeometry args={[0.05, 0.05, length, 8]} />
      <meshStandardMaterial color="#8a94a6" />
    </mesh>
  );
}

function Node3D({
  position,
  value,
  state,
  color,
  pointer,
  portal,
}: {
  position: Vector3;
  value: number;
  state: VisualState;
  color: string;
  pointer?: string;
  portal: React.RefObject<HTMLDivElement | null>;
}) {
  const radius = state === "compare" ? 0.48 : 0.4;
  return (
    <group position={position}>
      {state === "special" ? (
        <mesh>
          <octahedronGeometry args={[0.5]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ) : (
        <mesh>
          <sphereGeometry args={[radius, 32, 16]} />
          <meshStandardMaterial color={color} transparent={state === "skipped"} opacity={state === "skipped" ? 0.35 : 1} />
        </mesh>
      )}
      {state === "compare" && (
        <mesh>
          <sphereGeometry args={[0.62, 16, 8]} />
          <meshBasicMaterial color={color} wireframe />
        </mesh>
      )}
      {state === "done" && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.55, 0.06, 8, 32]} />
          <meshStandardMaterial color={color} />
        </mesh>
      )}
      {/* Labels go into our own container (portal). Without it, the first label was sometimes lost. */}
      <Html center distanceFactor={9} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }} portal={portal as React.RefObject<HTMLElement>}>
        <div className="select-none text-center leading-tight">
          <div className="rounded-md bg-card/90 px-1.5 text-base font-bold text-ink shadow">{value}</div>
          {state !== "normal" && <div className="mt-6 whitespace-nowrap rounded bg-card/90 px-1 text-[11px] font-semibold text-muted">{VISUAL_STATES[state].label}</div>}
          {pointer && <div className="whitespace-nowrap text-[11px] font-bold text-s-pointer">▲ {pointer}</div>}
        </div>
      </Html>
    </group>
  );
}

export default function Tree3D({ scene }: { scene: TreeScene }) {
  const colors = useStateColors();
  const controls = useRef<OrbitControlsImpl | null>(null);
  const labelLayer = useRef<HTMLDivElement | null>(null);
  const { placed, cols, depth } = layoutTree(scene.nodes, scene.root);

  const positions = useMemo(() => {
    const m = new Map<number, Vector3>();
    placed.forEach((p, id) => {
      m.set(id, new Vector3((p.col - (cols - 1) / 2) * X_GAP, ((depth - 1) / 2 - p.depth) * Y_GAP, 0));
    });
    return m;
  }, [placed, cols, depth]);

  // Move the camera back far enough to see the whole tree.
  const distance = Math.max(6, cols * X_GAP * 0.9, depth * Y_GAP * 1.3);

  const zoom = (factor: number) => {
    const c = controls.current;
    if (!c) return;
    c.object.position.multiplyScalar(factor);
    c.update();
  };

  if (scene.root === null) {
    return <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-line text-muted">The tree is empty.</div>;
  }

  return (
    <div className="relative">
      <div ref={labelLayer} className="relative h-[340px] w-full overflow-hidden rounded-xl border border-line bg-card-2" aria-hidden>
        <Canvas camera={{ position: [0, 0, distance], fov: 50 }} frameloop="demand" dpr={[1, 2]}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 6, 8]} intensity={1.1} />
          {scene.nodes.map((n) =>
            [n.left, n.right].map((child) =>
              child === null ? null : <Edge key={`${n.id}-${child}`} from={positions.get(n.id)!} to={positions.get(child)!} />,
            ),
          )}
          {scene.nodes.map((n) => {
            const state = scene.marks[n.id] ?? "normal";
            return (
              <Node3D
                key={n.id}
                position={positions.get(n.id)!}
                value={n.value}
                state={state}
                color={colors[state]}
                pointer={scene.pointers.find((p) => p.id === n.id)?.name}
                portal={labelLayer}
              />
            );
          })}
          <OrbitControls ref={controls} enablePan={false} minDistance={3} maxDistance={40} makeDefault />
        </Canvas>
      </div>
      <div className="absolute right-2 top-2 flex gap-1">
        <button type="button" onClick={() => zoom(0.85)} className="rounded-lg border border-line bg-card p-2 hover:bg-card-2" aria-label="Zoom in">
          <ZoomIn size={16} aria-hidden />
        </button>
        <button type="button" onClick={() => zoom(1.15)} className="rounded-lg border border-line bg-card p-2 hover:bg-card-2" aria-label="Zoom out">
          <ZoomOut size={16} aria-hidden />
        </button>
        <button type="button" onClick={() => controls.current?.reset()} className="rounded-lg border border-line bg-card p-2 hover:bg-card-2" aria-label="Reset the camera">
          <RotateCcw size={16} aria-hidden />
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">Drag to rotate. Scroll or pinch to zoom. The buttons do the same.</p>
    </div>
  );
}
