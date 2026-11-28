import type { Metadata } from "next";
import { allTopics, patterns } from "@/lib/content";
import { PatternMap } from "@/components/patterns/PatternMap";

export const metadata: Metadata = {
  title: "Pattern map",
  description: "Clues in a problem, and the methods they suggest.",
};

export default function PatternsPage() {
  const topics = allTopics.map((t) => ({ id: t.id, title: t.title, groupId: t.groupId }));
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Pattern map</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Problems often contain clues. Each clue below suggests a method to try first. A clue is a hint, not a rule. Always check
        that the method really fits.
      </p>
      <PatternMap patterns={patterns} topics={topics} />
    </div>
  );
}
