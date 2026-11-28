"use client";
/**
 * Shows code in C, Java, Python, and JavaScript, with tabs.
 * When a line number is given, that line is highlighted with a background, a bar, and a "▶" mark,
 * and the panel scrolls to it (without scrolling the page).
 */
import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { LANGUAGE_LABEL, type Language } from "@/content/lessonSchema";
import type { CodeBundle } from "@/lib/highlightTypes";

type Props = {
  code: CodeBundle;
  /** Abstract code point to highlight (from the current animation step). */
  point?: string;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  languages?: Language[];
  maxHeight?: number;
  title?: string;
};

export function CodePanel({ code, point, language, onLanguageChange, languages = ["c", "java", "python", "js"], maxHeight = 420, title }: Props) {
  const file = code[language];
  const activeLine = point ? file.points[point] : undefined;
  const scroller = useRef<HTMLDivElement>(null);
  const tabsId = useId();
  const [copied, setCopied] = useState(false);

  // Keep the active line in view inside the panel.
  useEffect(() => {
    const box = scroller.current;
    if (!box || !activeLine) return;
    const row = box.querySelector<HTMLElement>(`[data-line="${activeLine}"]`);
    if (!row) return;
    const top = row.offsetTop;
    if (top < box.scrollTop + 24 || top > box.scrollTop + box.clientHeight - 48) {
      box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3), behavior: "smooth" });
    }
  }, [activeLine, language]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  // Arrow keys move between tabs, as in the standard tabs pattern.
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = languages[(i + (e.key === "ArrowRight" ? 1 : languages.length - 1)) % languages.length]!;
    onLanguageChange(next);
    document.getElementById(`${tabsId}-${next}`)?.focus();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-line px-2">
        <div role="tablist" aria-label={title ?? "Code language"} className="flex overflow-x-auto">
          {languages.map((lang, i) => (
            <button
              key={lang}
              id={`${tabsId}-${lang}`}
              role="tab"
              type="button"
              aria-selected={lang === language}
              tabIndex={lang === language ? 0 : -1}
              onClick={() => onLanguageChange(lang)}
              onKeyDown={(e) => onTabKey(e, i)}
              className="border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted hover:text-ink aria-selected:border-accent aria-selected:text-ink"
            >
              {LANGUAGE_LABEL[lang]}
            </button>
          ))}
        </div>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-card-2" aria-label="Copy code">
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div ref={scroller} role="tabpanel" aria-labelledby={`${tabsId}-${language}`} className="relative overflow-auto" style={{ maxHeight }} tabIndex={0}>
        <pre className="min-w-max py-2 font-mono text-[13px] leading-6">
          {file.lines.map((tokens, i) => {
            const n = i + 1;
            const active = n === activeLine;
            return (
              <div
                key={n}
                data-line={n}
                aria-current={active ? "step" : undefined}
                className={`flex pr-4 ${active ? "border-l-4 border-s-pointer bg-[color-mix(in_srgb,var(--s-pointer)_16%,transparent)]" : "border-l-4 border-transparent"}`}
              >
                <span className="w-6 shrink-0 select-none text-center text-s-pointer" aria-hidden>
                  {active ? "▶" : ""}
                </span>
                <span className="w-8 shrink-0 select-none pr-3 text-right text-muted">{n}</span>
                <code>
                  {tokens.length === 0
                    ? " "
                    : tokens.map((tok, k) => (
                        <span key={k} className="shiki-token" style={{ color: tok.l, ["--shiki-dark" as string]: tok.d }}>
                          {tok.t}
                        </span>
                      ))}
                </code>
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
