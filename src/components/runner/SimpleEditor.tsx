"use client";
/**
 * A plain text box for code. Used on phones and tablets (where the full editor works poorly)
 * and when the student picks "Simple editor".
 *
 * Tab adds four spaces. To leave the box with the keyboard, press Escape and then Tab,
 * so keyboard users are never trapped.
 */
import { useRef } from "react";

export function SimpleEditor({ value, onChange, label, minRows = 14 }: { value: string; onChange: (v: string) => void; label: string; minRows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const escaped = useRef(false);
  const rows = Math.max(minRows, value.split("\n").length + 1);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      escaped.current = true;
      return;
    }
    if (e.key === "Tab" && !e.shiftKey && !escaped.current) {
      e.preventDefault();
      const el = e.currentTarget;
      const { selectionStart: s, selectionEnd: end } = el;
      const next = `${value.slice(0, s)}    ${value.slice(end)}`;
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = s + 4;
      });
      return;
    }
    escaped.current = false;
  };

  return (
    <div className="flex overflow-hidden rounded-xl border border-line bg-card font-mono text-[13px] leading-6">
      <pre aria-hidden className="select-none border-r border-line bg-card-2 px-2 py-2 text-right text-muted">
        {Array.from({ length: rows }, (_, i) => i + 1).join("\n")}
      </pre>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        rows={rows}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-label={label}
        aria-describedby="simple-editor-help"
        className="min-w-0 flex-1 resize-none whitespace-pre bg-transparent px-3 py-2 text-ink outline-none"
        wrap="off"
      />
      <span id="simple-editor-help" className="sr-only">
        Tab adds four spaces. Press Escape, then Tab, to move out of the code box.
      </span>
    </div>
  );
}
