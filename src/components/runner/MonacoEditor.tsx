"use client";
/**
 * The full code editor (Monaco, the editor inside VS Code).
 * It is loaded from this site (/vendor/monaco/vs), only when this component is shown.
 */
import Editor, { loader } from "@monaco-editor/react";
import { useEffect, useState } from "react";
import type { Language } from "@/content/lessonSchema";
import { withBase } from "@/lib/basePath";

let configured = false;
function configure() {
  if (configured) return;
  configured = true;
  loader.config({ paths: { vs: withBase("/vendor/monaco/vs") } });
}

const MONACO_LANG: Record<Language, string> = { c: "c", java: "java", python: "python", js: "javascript" };

/** Follows the site's light or dark theme. */
function useDarkClass(): boolean {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(document.documentElement.classList.contains("dark"));
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

export default function MonacoEditor({ value, onChange, language, label }: { value: string; onChange: (v: string) => void; language: Language; label: string }) {
  configure();
  const dark = useDarkClass();
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <Editor
        height="380px"
        language={MONACO_LANG[language]}
        value={value}
        theme={dark ? "vs-dark" : "vs"}
        onChange={(v) => onChange(v ?? "")}
        loading={<div className="flex h-[380px] items-center justify-center text-muted">Loading the code editor…</div>}
        options={{
          ariaLabel: label,
          fontSize: 14,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          tabSize: 4,
          automaticLayout: true,
          // Tab moves focus out of the editor when this is on; Ctrl+M (Cmd+M) switches it.
          tabFocusMode: false,
          accessibilitySupport: "auto",
          wordWrap: "off",
        }}
      />
      <p className="border-t border-line bg-card-2 px-3 py-1 text-xs text-muted">
        Keyboard tip: press Ctrl+M (or Cmd+M) to let the Tab key move out of the editor.
      </p>
    </div>
  );
}
