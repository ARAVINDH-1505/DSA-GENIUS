"use client";
/**
 * The study plan view. The student picks a plan (60, 90, or 180 days)
 * and ticks each day when it is done. Ticking a day counts as practice for the streak.
 */
import Link from "next/link";
import { useMemo } from "react";
import { BookOpen, CalendarCheck, Dumbbell, RotateCcw, Target } from "lucide-react";
import type { Group, Plan, PlanId } from "@/content/schema";
import { buildRoadmap, type RoadmapDay } from "@/lib/roadmap";
import { setActivePlan, toggleRoadmapDay } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";

const KIND = {
  learn: { label: "Learn", Icon: BookOpen },
  practice: { label: "Practise", Icon: Dumbbell },
  revision: { label: "Revise", Icon: RotateCcw },
  task: { label: "Test", Icon: Target },
} as const;

export function RoadmapView({ plans, groups }: { plans: Plan[]; groups: Group[] }) {
  const hydrated = useHydrated();
  const data = useSaved();
  const activeId: PlanId = data.roadmap.activePlan;
  const plan = plans.find((p) => p.id === activeId) ?? plans[0]!;
  const days = useMemo(() => buildRoadmap(plan, groups), [plan, groups]);
  const done = new Set(hydrated ? (data.roadmap.doneDays[plan.id] ?? []) : []);
  const percent = Math.round((done.size / plan.days) * 100);

  // Group days by phase, keeping the order.
  const phases: { title: string; days: RoadmapDay[] }[] = [];
  for (const d of days) {
    const last = phases.at(-1);
    if (last && last.title === d.phase) last.days.push(d);
    else phases.push({ title: d.phase, days: [d] });
  }

  const topicTitle = new Map(groups.flatMap((g) => g.topics.map((t) => [t.id, { title: t.title, groupId: g.id }] as const)));

  return (
    <div>
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-muted">Choose a plan</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {plans.map((p) => {
            const checked = p.id === plan.id;
            return (
              <label
                key={p.id}
                className={`cursor-pointer rounded-2xl border bg-card p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                  checked ? "border-accent ring-1 ring-accent" : "border-line hover:border-accent"
                }`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={checked}
                  onChange={() => update((d) => setActivePlan(d, p.id))}
                  className="sr-only"
                />
                <span className="flex items-center gap-2 font-bold">
                  <CalendarCheck size={18} aria-hidden className={checked ? "text-accent" : "text-muted"} />
                  {p.title}
                  {checked && <span className="ml-auto text-xs font-medium text-accent">Selected</span>}
                </span>
                <span className="mt-1 block text-sm text-muted">{p.who}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 rounded-2xl border border-line bg-card p-5">
        <p className="text-muted">{plan.suggestion}</p>
        <div className="mt-4 flex items-center gap-3">
          <div
            className="h-3 flex-1 overflow-hidden rounded-full bg-card-2"
            role="progressbar"
            aria-label="Plan progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div className="h-full rounded-full bg-s-done transition-[width]" style={{ width: `${percent}%` }} />
          </div>
          <span className="text-sm font-semibold tabular-nums">
            {done.size} / {plan.days} days ({percent}%)
          </span>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {phases.map((phase) => {
          const phaseDone = phase.days.filter((d) => done.has(d.day)).length;
          return (
            <section key={phase.title} aria-labelledby={`phase-${phase.days[0]!.day}`}>
              <h2 id={`phase-${phase.days[0]!.day}`} className="flex flex-wrap items-baseline gap-3 text-xl font-bold">
                {phase.title}
                <span className="text-sm font-normal text-muted">
                  Days {phase.days[0]!.day}–{phase.days.at(-1)!.day} · {phaseDone} of {phase.days.length} done
                </span>
              </h2>
              <ol className="mt-3 grid gap-2 md:grid-cols-2">
                {phase.days.map((d) => {
                  const isDone = done.has(d.day);
                  const { label, Icon } = KIND[d.kind];
                  const boxId = `day-${d.day}`;
                  return (
                    <li
                      key={d.day}
                      id={boxId}
                      className={`flex scroll-mt-24 items-start gap-3 rounded-xl border p-3 target:ring-2 target:ring-accent ${
                        isDone ? "border-s-done bg-card" : "border-line bg-card"
                      }`}
                    >
                      <input
                        id={`${boxId}-check`}
                        type="checkbox"
                        checked={isDone}
                        disabled={!hydrated}
                        onChange={() => update((s) => toggleRoadmapDay(s, plan.id, d.day), { activity: !isDone })}
                        className="mt-1 h-5 w-5 shrink-0 accent-[var(--s-done)]"
                      />
                      <div className="min-w-0">
                        <label htmlFor={`${boxId}-check`} className="cursor-pointer">
                          <span className="mr-2 text-sm font-bold tabular-nums">Day {d.day}</span>
                          <span className="inline-flex items-center gap-1 rounded bg-card-2 px-1.5 py-0.5 text-xs text-muted">
                            <Icon size={12} aria-hidden />
                            {label}
                          </span>
                          <span className={`mt-1 block ${isDone ? "text-muted line-through" : ""}`}>{d.title}</span>
                        </label>
                        {d.topicIds.length > 0 && (
                          <span className="mt-1 flex flex-wrap gap-2 text-sm">
                            {d.topicIds.map((id) => {
                              const t = topicTitle.get(id);
                              return t ? (
                                <Link key={id} href={`/learn/${t.groupId}/#${id}`} className="text-accent underline underline-offset-2">
                                  Open {t.title}
                                </Link>
                              ) : null;
                            })}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
