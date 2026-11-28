"use client";
/** On the home page: shows the streak and the next roadmap day, so the student can continue fast. */
import Link from "next/link";
import { Flame } from "lucide-react";
import type { Group, Plan } from "@/content/schema";
import { buildRoadmap } from "@/lib/roadmap";
import { today } from "@/lib/dates";
import { visibleStreak } from "@/storage/store";
import { useHydrated, useSaved } from "@/storage/useSaved";

export function ContinueCard({ plans, groups }: { plans: Plan[]; groups: Group[] }) {
  const hydrated = useHydrated();
  const data = useSaved();
  if (!hydrated) return <div className="h-36 rounded-2xl border border-line bg-card" aria-hidden />;

  const plan = plans.find((p) => p.id === data.roadmap.activePlan) ?? plans[0]!;
  const done = new Set(data.roadmap.doneDays[plan.id] ?? []);
  const next = buildRoadmap(plan, groups).find((d) => !done.has(d.day));
  const streak = visibleStreak(data, today());

  return (
    <section aria-labelledby="continue-title" className="rounded-2xl border border-line bg-card p-5">
      <h2 id="continue-title" className="text-lg font-bold">
        Continue
      </h2>
      <div className="mt-3 flex flex-wrap items-center gap-6">
        <p className="flex items-center gap-2">
          <Flame size={22} aria-hidden className="text-s-pointer" />
          <span>
            <span className="text-2xl font-bold">{streak}</span> <span className="text-muted">day streak</span>
          </span>
        </p>
        <p className="text-muted">
          {plan.title}: {done.size} of {plan.days} days done
        </p>
      </div>
      {next ? (
        <p className="mt-3">
          Next: <span className="font-semibold">Day {next.day}</span> — {next.title}.{" "}
          <Link href={`/roadmap/#day-${next.day}`} className="font-medium text-accent underline underline-offset-2">
            Open the roadmap
          </Link>
        </p>
      ) : (
        <p className="mt-3">You finished every day of this plan. Well done.</p>
      )}
    </section>
  );
}
