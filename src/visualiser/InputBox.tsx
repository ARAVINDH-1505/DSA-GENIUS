"use client";
/** The custom input box, with sample inputs and a plain-English error message. */
import { useId, useState } from "react";
import { Play } from "lucide-react";

type Props = {
  multiline?: boolean;
  label: string;
  help: string;
  value: string;
  samples: { label: string; input: string }[];
  error: string | null;
  onRun: (text: string) => void;
};

export function InputBox({ label, help, value, samples, error, onRun, multiline }: Props) {
  const [text, setText] = useState(value);
  const id = useId();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onRun(text);
      }}
      className="rounded-xl border border-line bg-card p-3"
    >
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="mt-1 flex gap-2">
        {multiline ? (
          <textarea
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-describedby={`${id}-help ${id}-err`}
            aria-invalid={error ? true : undefined}
            spellCheck={false}
            rows={Math.min(8, Math.max(3, text.split("\n").length + 1))}
            className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2 font-mono text-sm"
          />
        ) : (
          <input
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-describedby={`${id}-help ${id}-err`}
            aria-invalid={error ? true : undefined}
            spellCheck={false}
            autoComplete="off"
            className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 font-mono text-sm"
          />
        )}
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent hover:opacity-90">
          <Play size={14} aria-hidden /> Run
        </button>
      </div>
      <p id={`${id}-help`} className="mt-1 text-xs text-muted">
        {help}
      </p>
      <p id={`${id}-err`} role="alert" className="mt-1 text-sm font-medium text-s-changed">
        {error}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Sample inputs">
        {samples.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setText(s.input);
              onRun(s.input);
            }}
            className="rounded-md border border-line px-2 py-1 text-xs hover:border-accent"
          >
            {s.label}
          </button>
        ))}
      </div>
    </form>
  );
}
