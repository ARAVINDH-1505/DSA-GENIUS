"use client";
/**
 * The reusable visualiser.
 * Input box -> recording -> player -> picture, caption, code, variables, call stack, and cost.
 * A lesson can have several animations; they appear as tabs.
 *
 * Keyboard (when focus is inside the visualiser, but not in a text box):
 *   Space = play/pause, → = next step, ← = previous step, R = reset, + / - = speed.
 */
import { useMemo, useState } from "react";
import type { Language } from "@/content/lessonSchema";
import type { CodeBundle } from "@/lib/highlightTypes";
import { useSaved } from "@/storage/useSaved";
import { record } from "./core/recorder";
import type { Step, TracerDef } from "./core/types";
import { SPEEDS, usePlayer } from "./core/usePlayer";
import { getTracer } from "./registry";
import { SceneView } from "./SceneView";
import { InputBox } from "./InputBox";
import { CodePanel } from "./panels/CodePanel";
import { Caption, CallStackPanel, Controls, CostPanel, VariablesPanel } from "./panels/Panels";
import { Legend } from "./views2d/StateMarks";

export type VisualiserItem = { tracer: string; title: string; program: string; defaultInput: string };

export function handlePlayerKeys(e: React.KeyboardEvent, player: ReturnType<typeof usePlayer>) {
  const t = e.target as HTMLElement;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable) return;
  // Buttons react to Space themselves, so only handle Space when focus is not on a button.
  if (e.key === " " && t.tagName !== "BUTTON") {
    e.preventDefault();
    player.toggle();
  } else if (e.key === "ArrowRight" && t.getAttribute("role") !== "tab") {
    e.preventDefault();
    player.next();
  } else if (e.key === "ArrowLeft" && t.getAttribute("role") !== "tab") {
    e.preventDefault();
    player.prev();
  } else if (e.key === "r" || e.key === "R") {
    player.reset();
  } else if (e.key === "+" || e.key === "=") {
    const i = SPEEDS.indexOf(player.speed as (typeof SPEEDS)[number]);
    player.setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, i + 1)] ?? player.speed);
  } else if (e.key === "-") {
    const i = SPEEDS.indexOf(player.speed as (typeof SPEEDS)[number]);
    player.setSpeed(SPEEDS[Math.max(0, i - 1)] ?? player.speed);
  }
}

function OneVisualiser({ item, code }: { item: VisualiserItem; code: CodeBundle }) {
  const settings = useSaved().settings;
  const def = getTracer(item.tracer)!;
  const [input, setInput] = useState(item.defaultInput);
  const [runId, setRunId] = useState(0);
  const recording = useMemo(() => record(def, input), [def, input]);
  const [lastGood, setLastGood] = useState(recording.ok ? recording : null);
  if (recording.ok && recording !== lastGood) setLastGood(recording);
  const shown = recording.ok ? recording : lastGood;
  const [language, setLanguage] = useState<Language>(settings.codeLanguage);

  return (
    <div className="space-y-3">
      <InputBox
        label={def.inputLabel}
        help={def.inputHelp}
        multiline={def.multiline}
        value={input}
        samples={def.samples}
        error={recording.ok ? null : recording.error}
        onRun={(text) => {
          setInput(text);
          setRunId((r) => r + 1);
        }}
      />
      {shown && <Player key={`${input}-${runId}`} steps={shown.steps} truncated={shown.truncated} def={def} code={code} language={language} setLanguage={setLanguage} title={item.title} speed={settings.speed} />}
    </div>
  );
}

function Player({
  steps,
  truncated,
  def,
  code,
  language,
  setLanguage,
  title,
  speed,
}: {
  steps: Step[];
  truncated: boolean;
  def: TracerDef<unknown>;
  code: CodeBundle;
  language: Language;
  setLanguage: (l: Language) => void;
  title: string;
  speed: number;
}) {
  const player = usePlayer(steps.length, speed);
  const step = steps[player.index]!;
  const prev = player.index > 0 ? steps[player.index - 1] : undefined;
  const usesStack = steps.some((s) => s.callStack.length > 0);

  return (
    <div onKeyDown={(e) => handlePlayerKeys(e, player)} className="space-y-3">
      {truncated && (
        <p role="status" className="rounded-lg border border-s-changed p-2 text-sm">
          This input needs more than {steps.length} steps, so the animation stops early. Try a shorter input.
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <div className="overflow-x-auto rounded-xl border border-line bg-card p-3">
            <SceneView scene={step.scene} />
          </div>
          <Caption step={step} />
          <Controls player={player} total={steps.length} label={title} />
          <Legend states={def.view === "array" ? ["compare", "pointer", "changed", "done", "skipped"] : ["compare", "pointer", "changed", "done", "visited"]} />
        </div>
        <div className="min-w-0 space-y-3">
          <CodePanel code={code} point={step.point} language={language} onLanguageChange={setLanguage} maxHeight={360} title={`${title} code`} />
          <div className={`grid grid-cols-1 gap-3 ${usesStack ? "sm:grid-cols-2" : ""}`}>
            <VariablesPanel step={step} prev={prev} />
            {usesStack && <CallStackPanel step={step} />}
          </div>
          <CostPanel step={step} complexity={def.complexity} spaceLabel={def.spaceLabel} />
        </div>
      </div>
    </div>
  );
}

export function Visualiser({ items, code }: { items: VisualiserItem[]; code: Record<string, CodeBundle> }) {
  const [active, setActive] = useState(0);
  const item = items[active]!;
  return (
    <div className="rounded-2xl border border-line bg-bg p-3 sm:p-4" role="region" aria-label="Step-by-step animation">
      {items.length > 1 && (
        <div role="tablist" aria-label="Choose an animation" className="mb-3 flex flex-wrap gap-2">
          {items.map((it, i) => (
            <button
              key={it.tracer}
              role="tab"
              type="button"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-accent aria-selected:border-accent aria-selected:bg-accent aria-selected:text-on-accent"
            >
              {it.title}
            </button>
          ))}
        </div>
      )}
      <OneVisualiser key={item.tracer} item={item} code={code[item.program]!} />
    </div>
  );
}
