import type { Metadata } from "next";
import { plans } from "@/lib/content";
import { ProgressSummary } from "@/components/dashboard/ProgressSummary";

export const metadata: Metadata = {
  title: "My progress",
  description: "Your streak, practice days, plan progress, bookmarks, and notes.",
};

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">My progress</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Steady practice matters more than speed. A short session every day is a good habit.
      </p>
      <ProgressSummary plans={plans} />
    </div>
  );
}
