"use client";
/**
 * My progress: streak, a calendar of practice days, plan progress, bookmarks, and notes.
 * The full dashboard with badges and revision arrives in Stage 17.
 */
import Link from "next/link";
import { Bookmark, CalendarDays, Flame, NotebookPen, Trophy } from "lucide-react";
import type { Plan } from "@/content/schema";
import { addDays, fromDayString, today } from "@/lib/dates";
import { toggleBookmark, visibleStreak } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";

const WEEKS = 12;
const DAY_NAMES = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

/** Builds a grid of the last 12 weeks, Monday first. Each cell is a day string or null (future). */
function calendarGrid(todayStr: string): (string | null)[][] {
  const t = fromDayString(todayStr);
  const weekday = (t.getDay() + 6) % 7; // Monday = 0
  const start = addDays(todayStr, -weekday - (WEEKS - 1) * 7);
  return Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const day = addDays(start, w * 7 + d);
      return day > todayStr ? null : day;
    }),
  );
}

function pageLabel(id: string): string {
  if (id.startsWith("group:")) return `Group: ${id.slice(6)}`;
  if (id.startsWith("page:")) return `Page: ${id.slice(5)}`;
  return id;
}

export function ProgressSummary({ plans }: { plans: Plan[] }) {
  const hydrated = useHydrated();
  const data = useSaved();
  if (!hydrated) return <p className="mt-8 text-muted">Loading your progress…</p>;

  const day = today();
  const active = new Set(data.activityDays);
  const grid = calendarGrid(day);
  const last84 = grid.flat().filter((d) => d && active.has(d)).length;
  const notes = Object.entries(data.notes);

  return (
    <div className="mt-8 space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={<Flame aria-hidden className="text-s-pointer" />} label="Current streak" value={days(visibleStreak(data, day))} />
        <Stat icon={<Trophy aria-hidden className="text-s-done" />} label="Longest streak" value={days(data.streak.longest)} />
        <Stat icon={<CalendarDays aria-hidden className="text-s-compare" />} label={`Practice days in the last ${WEEKS} weeks`} value={String(last84)} />
      </div>

      <section aria-labelledby="cal-title" className="rounded-2xl border border-line bg-card p-5">
        <h2 id="cal-title" className="font-bold">
          Practice calendar
        </h2>
        <p className="mt-1 text-sm text-muted">
          A day counts when you tick a roadmap day or write a note. Later stages also count quizzes and problems.
        </p>
        <div className="mt-4 flex gap-1 overflow-x-auto">
          <div className="mr-1 grid grid-rows-7 gap-1 text-[10px] text-muted" aria-hidden>
            {DAY_NAMES.map((n, i) => (
              <span key={i} className="h-4 leading-4">
                {n}
              </span>
            ))}
          </div>
          {grid.map((week, w) => (
            <div key={w} className="grid grid-rows-7 gap-1">
              {week.map((d, i) =>
                d === null ? (
                  <span key={i} className="h-4 w-4" aria-hidden />
                ) : (
                  <span
                    key={d}
                    title={`${d}: ${active.has(d) ? "practised" : "no practice"}`}
                    aria-label={`${d}: ${active.has(d) ? "practised" : "no practice"}`}
                    role="img"
                    className={`flex h-4 w-4 items-center justify-center rounded-sm text-[9px] ${
                      active.has(d) ? "bg-s-done text-on-accent" : "border border-line bg-card-2"
                    } ${d === day ? "ring-2 ring-accent" : ""}`}
                  >
                    {active.has(d) ? "✓" : ""}
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="plans-title" className="rounded-2xl border border-line bg-card p-5">
        <h2 id="plans-title" className="font-bold">
          Study plans
        </h2>
        <ul className="mt-3 space-y-3">
          {plans.map((p) => {
            const done = data.roadmap.doneDays[p.id]?.length ?? 0;
            const pct = Math.round((done / p.days) * 100);
            return (
              <li key={p.id}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">
                    {p.title}
                    {data.roadmap.activePlan === p.id && <span className="ml-2 text-xs text-accent">(selected)</span>}
                  </span>
                  <span className="tabular-nums text-muted">
                    {done} / {p.days} days
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-card-2" role="progressbar" aria-label={`${p.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                  <div className="h-full bg-s-done" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <Link href="/roadmap/" className="mt-3 inline-block text-sm font-medium text-accent underline underline-offset-2">
          Open the roadmap
        </Link>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="bm-title" className="rounded-2xl border border-line bg-card p-5">
          <h2 id="bm-title" className="flex items-center gap-2 font-bold">
            <Bookmark size={18} aria-hidden /> Bookmarks
          </h2>
          {data.bookmarks.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No bookmarks yet. Use the Bookmark button on any lesson or page.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {data.bookmarks.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-2">
                  <Link href={b.href} className="text-accent underline underline-offset-2">
                    {b.title}
                  </Link>
                  <button
                    type="button"
                    className="text-xs text-muted underline"
                    onClick={() => update((d) => toggleBookmark(d, b))}
                    aria-label={`Remove bookmark ${b.title}`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="notes-title" className="rounded-2xl border border-line bg-card p-5">
          <h2 id="notes-title" className="flex items-center gap-2 font-bold">
            <NotebookPen size={18} aria-hidden /> Notes
          </h2>
          {notes.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No notes yet. Each lesson and group page has a notes box.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {notes.map(([id, text]) => (
                <li key={id}>
                  <p className="text-xs font-semibold text-muted">{pageLabel(id)}</p>
                  <p className="line-clamp-3 whitespace-pre-wrap text-sm">{text}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      {icon}
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

/** "1 day", "2 days". */
function days(n: number): string {
  return `${n} ${n === 1 ? "day" : "days"}`;
}
