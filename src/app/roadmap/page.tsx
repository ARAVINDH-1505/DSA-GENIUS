import type { Metadata } from "next";
import { groups, plans } from "@/lib/content";
import { RoadmapView } from "@/components/roadmap/RoadmapView";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "Day-by-day study plans of 60, 90, and 180 days.",
};

export default function RoadmapPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Roadmap</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Pick a plan. Each day has one main task. Every seventh day is a revision day. Tick a day when you finish it.
      </p>
      <RoadmapView plans={plans} groups={groups} />
    </div>
  );
}
