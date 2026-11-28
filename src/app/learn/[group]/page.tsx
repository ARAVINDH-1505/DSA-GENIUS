import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGroup, groups } from "@/lib/content";
import { LearnSidebar } from "@/components/learn/LearnSidebar";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { NotesPanel } from "@/components/ui/NotesPanel";
import { LessonBadge } from "@/components/lesson/LessonStatus";
import { loadAllLessons } from "@/content/lessons";

type Params = { group: string };

/** One static page per group is made at build time. */
export function generateStaticParams(): Params[] {
  return groups.map((g) => ({ group: g.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const g = getGroup((await params).group);
  return g ? { title: g.title, description: g.short } : {};
}

export default async function GroupPage({ params }: { params: Promise<Params> }) {
  const group = getGroup((await params).group);
  if (!group) notFound();

  const lessonIds = new Set(loadAllLessons().map((e) => e.lesson.id));
  const index = groups.findIndex((g) => g.id === group.id);
  const prev = groups[index - 1];
  const next = groups[index + 1];

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[16rem_1fr]">
      <aside>
        <LearnSidebar groups={groups} currentId={group.id} />
      </aside>
      <div>
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/learn/" className="hover:text-ink">
            Learn
          </Link>{" "}
          / Group {group.order}
        </nav>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {group.order}. {group.title}
            </h1>
            <p className="mt-2 max-w-2xl text-muted">{group.short}</p>
          </div>
          <BookmarkButton id={`group:${group.id}`} title={group.title} href={`/learn/${group.id}/`} />
        </div>

        <ol className="mt-8 space-y-3">
          {group.topics.map((t, i) => (
            <li
              key={t.id}
              id={t.id}
              className="scroll-mt-24 rounded-2xl border border-line bg-card p-5 target:border-accent target:ring-2 target:ring-accent"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-card-2 text-sm font-bold tabular-nums">
                  {i + 1}
                </span>
                <h2 className="text-lg font-semibold">
                  {lessonIds.has(t.id) ? (
                    <Link href={`/learn/${group.id}/${t.id}/`} className="hover:text-accent">
                      {t.title}
                    </Link>
                  ) : (
                    t.title
                  )}
                </h2>
                <LevelBadge level={t.level} />
                {lessonIds.has(t.id) ? (
                  <span className="ml-auto flex items-center gap-2">
                    <LessonBadge lessonId={t.id} />
                    <Link
                      href={`/learn/${group.id}/${t.id}/`}
                      className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent hover:opacity-90"
                    >
                      Open lesson
                    </Link>
                  </span>
                ) : (
                  <span className="ml-auto rounded-full bg-card-2 px-2.5 py-1 text-xs font-medium text-muted">
                    Lesson coming in a later stage
                  </span>
                )}
              </div>
              <p className="mt-2 text-muted">{t.short}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <NotesPanel pageId={`group:${group.id}`} title={`My notes on ${group.title}`} />
        </div>

        <nav aria-label="Other groups" className="mt-10 flex flex-wrap justify-between gap-3">
          {prev ? (
            <Link href={`/learn/${prev.id}/`} className="rounded-xl border border-line bg-card px-4 py-3 hover:border-accent">
              <span className="block text-xs text-muted">Previous group</span>
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/learn/${next.id}/`} className="rounded-xl border border-line bg-card px-4 py-3 text-right hover:border-accent">
              <span className="block text-xs text-muted">Next group</span>
              {next.title}
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
