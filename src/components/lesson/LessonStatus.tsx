"use client";
/**
 * Lesson progress: opening a lesson marks it as "reading" (if it was not started).
 * The student marks it as done with a button. Marking done counts as practice for the streak.
 */
import { useEffect } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { setLessonStatus } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";

export function LessonStatus({ lessonId }: { lessonId: string }) {
  const hydrated = useHydrated();
  const status = useSaved().progress[lessonId]?.status ?? "not-started";

  useEffect(() => {
    if (hydrated && status === "not-started") update((d) => setLessonStatus(d, lessonId, "reading"));
  }, [hydrated, status, lessonId]);

  const done = hydrated && status === "done";
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => update((d) => setLessonStatus(d, lessonId, done ? "reading" : "done"), { activity: !done })}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-card-2 ${done ? "border-s-done" : "border-line bg-card"}`}
    >
      {done ? <CheckCircle2 size={16} aria-hidden className="text-s-done" /> : <Circle size={16} aria-hidden />}
      {done ? "Lesson done" : "Mark lesson as done"}
    </button>
  );
}

/** A small status label for lists of lessons. */
export function LessonBadge({ lessonId }: { lessonId: string }) {
  const hydrated = useHydrated();
  const status = useSaved().progress[lessonId]?.status;
  if (!hydrated || !status || status === "not-started") return null;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status === "done" ? "bg-s-done text-on-accent" : "bg-card-2 text-muted"}`}>
      {status === "done" ? "✓ Done" : "Reading"}
    </span>
  );
}
