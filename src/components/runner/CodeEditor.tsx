"use client";
/**
 * Chooses the editor: the full editor on computers, a simple text box on touch screens.
 * The student can override the choice in Settings.
 */
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Language } from "@/content/lessonSchema";
import { useSaved } from "@/storage/useSaved";
import { SimpleEditor } from "./SimpleEditor";

const MonacoEditor = dynamic(() => import("./MonacoEditor"), {
  ssr: false,
  loading: () => <div className="flex h-[380px] items-center justify-center rounded-xl border border-line text-muted">Loading the code editor…</div>,
});

/** True on phones and tablets, where the main pointer is a finger. */
function useCoarsePointer(): boolean | null {
  const [coarse, setCoarse] = useState<boolean | null>(null);
  useEffect(() => setCoarse(window.matchMedia("(pointer: coarse)").matches), []);
  return coarse;
}

export function CodeEditor(props: { value: string; onChange: (v: string) => void; language: Language; label: string }) {
  const pref = useSaved().settings.editor;
  const coarse = useCoarsePointer();
  if (coarse === null) return <div className="h-[380px] rounded-xl border border-line" aria-hidden />;
  const full = pref === "full" || (pref === "auto" && !coarse);
  return full ? <MonacoEditor {...props} /> : <SimpleEditor value={props.value} onChange={props.onChange} label={props.label} />;
}
