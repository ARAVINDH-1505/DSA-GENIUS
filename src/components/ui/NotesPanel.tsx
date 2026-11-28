"use client";
/**
 * A place for the student's own notes on a page.
 * Notes save a short moment after typing stops, so typing stays smooth.
 */
import { useEffect, useId, useRef, useState } from "react";
import { update, useHydrated, useSaved } from "@/storage/useSaved";
import { MAX_NOTE_LENGTH, setNote } from "@/storage/store";

export function NotesPanel({ pageId, title = "My notes" }: { pageId: string; title?: string }) {
  const hydrated = useHydrated();
  const saved = useSaved().notes[pageId] ?? "";
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loaded = useRef(false);
  const fieldId = useId();

  // Load the saved note once, after the page is ready in the browser.
  useEffect(() => {
    if (hydrated && !loaded.current) {
      loaded.current = true;
      setText(saved);
    }
  }, [hydrated, saved]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onChange = (value: string) => {
    setText(value);
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      update((d) => setNote(d, pageId, value), { activity: value.trim().length > 0 });
      setStatus("saved");
    }, 600);
  };

  return (
    <section aria-labelledby={`${fieldId}-label`} className="rounded-2xl border border-line bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 id={`${fieldId}-label`} className="text-lg font-bold">
          <label htmlFor={fieldId}>{title}</label>
        </h2>
        <span className="text-xs text-muted" aria-live="polite">
          {status === "saving" ? "Saving…" : status === "saved" ? "Saved in this browser" : ""}
        </span>
      </div>
      <textarea
        id={fieldId}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        maxLength={MAX_NOTE_LENGTH}
        disabled={!hydrated}
        rows={5}
        placeholder="Write what you learned, or what is still unclear."
        className="mt-3 w-full resize-y rounded-xl border border-line bg-bg p-3 text-ink placeholder:text-muted"
      />
    </section>
  );
}
