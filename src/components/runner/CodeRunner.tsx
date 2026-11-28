"use client";
/**
 * The code runner panel: language tabs, editor, Run / Stop / Reset, output, and test results.
 * The student's code is saved in this browser only, one copy per problem and language.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Play, RotateCcw, Square, XCircle } from "lucide-react";
import { LANGUAGE_LABEL, type Language } from "@/content/lessonSchema";
import { runCode } from "@/runner/runner";
import type { RunResult, TestSpec } from "@/runner/types";
import { TIME_LIMIT_MS } from "@/runner/types";
import { setCode, updateProblem } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";
import { CodeEditor } from "./CodeEditor";

type Props = {
  /** Where the code is saved, for example "problem:tree-height" or "playground". */
  storageKey: string;
  languages: Language[];
  starters: Record<Language, string>;
  /** Test cases for a practice problem. Without them, "Run" runs the code as a program. */
  tests?: TestSpec;
  problemId?: string;
};

export function CodeRunner({ storageKey, languages, starters, tests, problemId }: Props) {
  const hydrated = useHydrated();
  const saved = useSaved();
  const judge0 = saved.settings.judge0;
  const prefLang = saved.settings.codeLanguage as Language;
  const [lang, setLang] = useState<Language | null>(null);
  const language: Language = lang ?? (languages.includes(prefLang) ? prefLang : languages[0]!);

  const key = `${storageKey}:${language}`;
  const [drafts, setDrafts] = useState<Partial<Record<Language, string>>>({});
  const code = drafts[language] ?? (hydrated ? saved.code[key] : undefined) ?? starters[language];

  const [stdin, setStdin] = useState("Asha");
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [liveOut, setLiveOut] = useState("");
  const abort = useRef<AbortController | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    abort.current?.abort();
  }, []);

  const onEdit = (text: string) => {
    setDrafts((d) => ({ ...d, [language]: text }));
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => update((d) => setCode(d, key, text === starters[language] ? "" : text)), 700);
  };

  const run = async () => {
    abort.current = new AbortController();
    setRunning(true);
    setResult(null);
    setLiveOut("");
    setStatus("Starting…");
    const res = await runCode(
      { language, code, stdin, tests },
      judge0,
      {
        onOutput: (_s, t) => setLiveOut((o) => (o.length < 20000 ? o + t : o)),
        onStatus: setStatus,
      },
      abort.current.signal,
    );
    setResult(res);
    setRunning(false);
    setStatus("");
    if (problemId && tests) update((d) => updateProblem(d, problemId, { status: "tried", attempt: true }), { activity: true });
  };

  const reset = () => {
    if (!window.confirm(`Replace your ${LANGUAGE_LABEL[language]} code with the starter code? Your current code will be lost.`)) return;
    setDrafts((d) => ({ ...d, [language]: starters[language] }));
    update((d) => setCode(d, key, ""));
  };

  const needsServer = (language === "c" || language === "java") && !(judge0.enabled && judge0.url);
  const passed = result?.cases?.filter((c) => c.passed).length ?? 0;
  const allPassed = !!result?.cases && result.cases.length > 0 && passed === result.cases.length;

  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Language" className="flex flex-wrap gap-2">
        {languages.map((l) => (
          <button
            key={l}
            role="tab"
            type="button"
            aria-selected={l === language}
            onClick={() => setLang(l)}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-accent aria-selected:border-accent aria-selected:bg-accent aria-selected:text-on-accent"
          >
            {LANGUAGE_LABEL[l]}
            {(l === "c" || l === "java") && <span className="ml-1 text-xs opacity-80">(server)</span>}
          </button>
        ))}
      </div>

      {needsServer && (
        <p className="rounded-lg border border-s-pointer p-3 text-sm">
          {LANGUAGE_LABEL[language]} cannot run inside the browser. You can still write and read code here. To run it, turn on a
          code-run server on the{" "}
          <Link href="/settings/#code-server" className="text-accent underline underline-offset-2">
            Settings page
          </Link>
          . Your code is then sent to that server.
        </p>
      )}

      <CodeEditor key={language} value={code} onChange={onEdit} language={language} label={`${LANGUAGE_LABEL[language]} code editor`} />

      {!tests && (
        <label className="block text-sm">
          <span className="font-semibold">Input (what your program reads)</span>
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={3}
            spellCheck={false}
            className="mt-1 w-full rounded-lg border border-line bg-bg p-2 font-mono text-sm"
          />
        </label>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={run}
          disabled={running || needsServer}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-semibold text-on-accent hover:opacity-90 disabled:opacity-40"
        >
          {running ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Play size={16} aria-hidden />}
          {tests ? "Run the tests" : "Run"}
        </button>
        <button
          type="button"
          onClick={() => abort.current?.abort()}
          disabled={!running}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 font-semibold hover:bg-card-2 disabled:opacity-40"
        >
          <Square size={14} aria-hidden /> Stop
        </button>
        <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm hover:bg-card-2">
          <RotateCcw size={14} aria-hidden /> Reset to starter code
        </button>
        <span className="text-xs text-muted">Time limit: {TIME_LIMIT_MS[language] / 1000} seconds.</span>
      </div>

      <div role="status" aria-live="polite" className="text-sm text-muted">
        {status}
      </div>

      {(running || result) && (
        <div className="space-y-3">
          {result?.cases && (
            <section aria-label="Test results" className="rounded-xl border border-line bg-card p-3">
              <p className={`flex items-center gap-2 font-semibold ${allPassed ? "text-s-done" : ""}`}>
                {allPassed ? <CheckCircle2 size={18} aria-hidden /> : <XCircle size={18} aria-hidden className="text-s-changed" />}
                {passed} of {result.cases.length} tests passed.
              </p>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[32rem] text-sm">
                  <thead>
                    <tr className="text-left text-muted">
                      <th className="py-1 pr-2">Result</th>
                      <th className="py-1 pr-2">Test</th>
                      <th className="py-1 pr-2">Expected</th>
                      <th className="py-1">Your answer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.cases.map((c, i) => (
                      <tr key={i} className="border-t border-line align-top">
                        <td className={`py-1 pr-2 font-semibold ${c.passed ? "text-s-done" : "text-s-changed"}`}>{c.passed ? "✓ pass" : "✗ fail"}</td>
                        <td className="py-1 pr-2">
                          {c.name} <span className="text-xs text-muted">({c.category})</span>
                        </td>
                        <td className="whitespace-pre-wrap break-all py-1 pr-2 font-mono">{c.expected}</td>
                        <td className="whitespace-pre-wrap break-all py-1 font-mono">{c.got}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-muted">
                Answers are shown in a simple text form: a number, true or false, or a list written as its length and then its items.
                The large test cases run only in the site&apos;s own checks, not here.
              </p>
              {allPassed && problemId && (
                <button
                  type="button"
                  onClick={() => update((d) => updateProblem(d, problemId, { status: "solved" }), { activity: true })}
                  className="mt-2 rounded-lg bg-s-done px-3 py-1.5 text-sm font-semibold text-on-accent"
                >
                  Mark this problem as solved
                </button>
              )}
            </section>
          )}
          <section aria-label="Output" className="rounded-xl border border-line bg-card">
            <p className="border-b border-line px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-muted">
              {tests ? "Your printed output" : "Output"}
              {result && ` · ${result.status === "ok" ? "finished" : result.status === "timeout" ? "time limit" : result.status === "stopped" ? "stopped" : "error"} · ${result.ms} ms`}
            </p>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap p-3 font-mono text-sm">
              {(result ? result.stdout : liveOut) || <span className="text-muted">{running ? "Waiting for output…" : "(nothing was printed)"}</span>}
            </pre>
            {result?.stderr && <pre className="max-h-72 overflow-auto whitespace-pre-wrap border-t border-line p-3 font-mono text-sm text-s-changed">{result.stderr}</pre>}
            {result?.truncated && <p className="border-t border-line px-3 py-1.5 text-xs text-muted">The output was very long, so it was cut.</p>}
          </section>
        </div>
      )}
    </div>
  );
}
