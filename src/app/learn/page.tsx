import type { Metadata } from "next";
import Link from "next/link";
import { groups } from "@/lib/content";
import { LearnSidebar } from "@/components/learn/LearnSidebar";
import { LevelBadge } from "@/components/ui/LevelBadge";

export const metadata: Metadata = {
  title: "Learn",
  description: "All eleven groups of DSA Genius, in teaching order.",
};

export default function LearnPage() {
  const total = groups.reduce((n, g) => n + g.topics.length, 0);
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[16rem_1fr]">
      <aside>
        <LearnSidebar groups={groups} />
      </aside>
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Learn</h1>
        <p className="mt-2 max-w-2xl text-muted">
          There are {groups.length} groups and {total} topics. Each group builds on the groups before it, so study them in order.
        </p>
        <ol className="mt-8 space-y-6">
          {groups.map((g) => (
            <li key={g.id} className="rounded-2xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold">
                  <Link href={`/learn/${g.id}/`} className="hover:text-accent">
                    {g.order}. {g.title}
                  </Link>
                </h2>
                <span className="text-sm text-muted">{g.topics.length} topics</span>
              </div>
              <p className="mt-1 text-muted">{g.short}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.topics.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/learn/${g.id}/#${t.id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent"
                    >
                      {t.title}
                      <LevelBadge level={t.level} />
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
