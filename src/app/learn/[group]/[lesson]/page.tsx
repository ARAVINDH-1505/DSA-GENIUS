import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ListChecks } from "lucide-react";
import { getLessonEntry, loadAllLessons } from "@/content/lessons";
import { getGroup, getTopic } from "@/lib/content";
import { highlightProgram } from "@/lib/highlight";
import { renderMdx } from "@/components/mdx/renderMdx";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { NotesPanel } from "@/components/ui/NotesPanel";
import { LessonStatus } from "@/components/lesson/LessonStatus";
import { Quiz } from "@/components/lesson/Quiz";
import { CodeTabs } from "@/components/lesson/CodeTabs";
import { ProblemBadge } from "@/components/practice/ProblemBadge";
import { Visualiser } from "@/visualiser/Visualiser";
import { CompareVisualiser } from "@/visualiser/CompareVisualiser";
import type { CodeBundle } from "@/lib/highlightTypes";

type Params = { group: string; lesson: string };

export function generateStaticParams(): Params[] {
  return loadAllLessons().map((e) => ({ group: e.lesson.group, lesson: e.lesson.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const entry = getLessonEntry((await params).lesson);
  return entry ? { title: entry.lesson.title, description: entry.lesson.summary[0] } : {};
}

/** The 13 sections of the lesson template, in order. Sections 1 to 4 come from lesson.mdx. */
const SECTIONS = [
  ["real-life-example", "Real-life example"],
  ["simple-definition", "Simple definition"],
  ["why-it-exists", "Why it exists"],
  ["visual-explanation", "Visual explanation"],
  ["animation", "Step-by-step animation"],
  ["code", "Code"],
  ["complexity", "Time and space"],
  ["mistakes", "Common mistakes"],
  ["edge-cases", "Edge cases"],
  ["patterns", "Interview patterns"],
  ["practice", "Practice problems"],
  ["quiz", "Quiz"],
  ["summary", "Five-line summary"],
] as const;

function Section({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-line pt-8">
      <p className="text-xs font-bold uppercase tracking-wide text-accent-2">Section {n} of 13</p>
      <h2 id={`${id}-h`} className="mt-1 text-2xl font-bold">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const DIFFICULTY_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;

export default async function LessonPage({ params }: { params: Promise<Params> }) {
  const { lesson: lessonId } = await params;
  const entry = getLessonEntry(lessonId);
  if (!entry) notFound();
  const { lesson, mdx, problems } = entry;
  const group = getGroup(lesson.group)!;
  const topic = getTopic(lesson.id);

  const { content } = await renderMdx(mdx);
  const code: Record<string, CodeBundle> = {};
  for (const p of lesson.programs) code[p.id] = await highlightProgram(entry.dir, p);

  const problemList = (["easy", "medium", "hard"] as const).flatMap((level) =>
    lesson.problems[level].map((id) => ({ level, problem: problems.find((p) => p.problem.id === id)!.problem })),
  );

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav aria-label="Lesson sections" className="sticky top-20">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">In this lesson</p>
          <ol className="space-y-0.5 text-sm">
            {SECTIONS.map(([id, label], i) => (
              <li key={id}>
                <a href={`#${id}`} className="flex gap-2 rounded-md px-2 py-1 text-muted hover:bg-card-2 hover:text-ink">
                  <span className="w-5 text-right tabular-nums">{i + 1}</span>
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <article className="min-w-0">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/learn/" className="hover:text-ink">
            Learn
          </Link>{" "}
          /{" "}
          <Link href={`/learn/${group.id}/`} className="hover:text-ink">
            {group.title}
          </Link>
        </nav>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{lesson.title}</h1>
            <p className="mt-2 max-w-2xl text-muted">{topic?.short}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <LevelBadge level={lesson.level} />
              {lesson.prerequisites.length > 0 && (
                <span className="text-xs text-muted">
                  Learn first:{" "}
                  {lesson.prerequisites.map((id, i) => {
                    const t = getTopic(id);
                    return (
                      <span key={id}>
                        {i > 0 && ", "}
                        <Link href={`/learn/${t?.groupId}/#${id}`} className="underline underline-offset-2">
                          {t?.title ?? id}
                        </Link>
                      </span>
                    );
                  })}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <LessonStatus lessonId={lesson.id} />
            <BookmarkButton id={`lesson:${lesson.id}`} title={lesson.title} href={`/learn/${group.id}/${lesson.id}/`} />
          </div>
        </div>

        {/* Sections 1 to 4: prose from lesson.mdx */}
        <div className="prose-lesson mt-6 text-[1.05rem] [&>h2]:border-t [&>h2]:border-line [&>h2]:pt-8">{content}</div>

        <div className="mt-10 space-y-10">
          <Section id="animation" n={5} title="Step-by-step animation">
            <p className="mb-4 text-muted">
              Press Play, or step one move at a time. Type your own input to see how the algorithm handles it. The highlighted
              code line matches each step.
            </p>
            <Visualiser items={lesson.visualisers} code={code} />
            {lesson.compare && (
              <div className="mt-8">
                <h3 className="mb-2 text-lg font-semibold">{lesson.compare.title}</h3>
                <CompareVisualiser title={lesson.compare.title} brute={lesson.compare.brute} optimal={lesson.compare.optimal} defaultInput={lesson.compare.defaultInput} />
              </div>
            )}
          </Section>

          <Section id="code" n={6} title="Code in C, Java, and Python">
            <p className="mb-4 text-muted">Every version below is tested on normal, empty, single-item, repeated, large, and negative inputs.</p>
            <CodeTabs programs={lesson.programs.map((p) => ({ id: p.id, title: p.title, code: code[p.id]! }))} />
          </Section>

          <Section id="complexity" n={7} title="Time and space complexity">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-sm">
                <thead>
                  <tr className="bg-card-2 text-left">
                    <th className="border border-line p-2">Method</th>
                    <th className="border border-line p-2">Best</th>
                    <th className="border border-line p-2">Average</th>
                    <th className="border border-line p-2">Worst</th>
                    <th className="border border-line p-2">Extra space</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.complexity.map((c) => (
                    <tr key={c.label}>
                      <th scope="row" className="border border-line p-2 text-left font-semibold">
                        {c.label}
                      </th>
                      <td className="border border-line p-2 font-mono">{c.time.best}</td>
                      <td className="border border-line p-2 font-mono">{c.time.average}</td>
                      <td className="border border-line p-2 font-mono">{c.time.worst}</td>
                      <td className="border border-line p-2 font-mono">{c.space}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="mt-4 space-y-3">
              {lesson.complexity.map((c) => (
                <li key={c.label} className="rounded-xl border border-line bg-card p-4">
                  <p className="font-semibold">{c.label}</p>
                  <p className="mt-1">
                    <span className="font-medium">Why the time is {c.time.worst}: </span>
                    {c.timeReason}
                  </p>
                  <p className="mt-1">
                    <span className="font-medium">Why the space is {c.space}: </span>
                    {c.spaceReason}
                  </p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="mistakes" n={8} title="Common mistakes">
            <ul className="space-y-3">
              {lesson.mistakes.map((m) => (
                <li key={m.mistake} className="flex gap-3 rounded-xl border border-line bg-card p-4">
                  <AlertTriangle size={20} className="mt-0.5 shrink-0 text-s-changed" aria-hidden />
                  <div>
                    <p className="font-semibold">
                      <span className="sr-only">Mistake: </span>
                      {m.mistake}
                    </p>
                    <p className="mt-1 text-muted">
                      <span className="font-medium text-ink">Fix: </span>
                      {m.fix}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="edge-cases" n={9} title="Edge cases">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] border-collapse text-sm">
                <thead>
                  <tr className="bg-card-2 text-left">
                    <th className="border border-line p-2">Input</th>
                    <th className="border border-line p-2">Expected</th>
                    <th className="border border-line p-2">Why it matters</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.edgeCases.map((e) => (
                    <tr key={e.input}>
                      <td className="border border-line p-2 font-mono">{e.input}</td>
                      <td className="border border-line p-2 font-mono">{e.expected}</td>
                      <td className="border border-line p-2">{e.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="patterns" n={10} title="Interview patterns">
            <ul className="grid gap-3 md:grid-cols-2">
              {lesson.patterns.map((p) => (
                <li key={p.name} className="rounded-xl border border-line bg-card p-4">
                  <p className="font-semibold">{p.name}</p>
                  <p className="mt-1 text-sm">
                    <span className="font-medium">Clue: </span>
                    {p.clue}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    <span className="font-medium text-ink">Example: </span>
                    {p.example}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm">
              <Link href="/patterns/" className="text-accent underline underline-offset-2">
                Open the full pattern map
              </Link>
            </p>
          </Section>

          <Section id="practice" n={11} title="Practice problems">
            <p className="mb-4 text-muted">Each problem has three hints that open one at a time, and a full walkthrough.</p>
            <ul className="grid gap-3 md:grid-cols-3">
              {problemList.map(({ level, problem }) => (
                <li key={problem.id}>
                  <Link href={`/practice/${problem.id}/`} className="block h-full rounded-xl border border-line bg-card p-4 hover:border-accent">
                    <span className="text-xs font-bold uppercase tracking-wide text-accent-2">{DIFFICULTY_LABEL[level]}</span>
                    <span className="mt-1 block font-semibold">{problem.title}</span>
                    <span className="mt-2 block">
                      <ProblemBadge problemId={problem.id} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="quiz" n={12} title="Quiz">
            <Quiz lessonId={lesson.id} questions={lesson.quiz} />
          </Section>

          <Section id="summary" n={13} title="Five-line summary">
            <ol className="space-y-2">
              {lesson.summary.map((line, i) => (
                <li key={i} className="flex gap-3 rounded-lg border border-line bg-card p-3">
                  <ListChecks size={18} className="mt-0.5 shrink-0 text-s-done" aria-hidden />
                  {line}
                </li>
              ))}
            </ol>
            <h3 className="mt-6 font-semibold">Revision cheat sheet</h3>
            <ul className="mt-2 list-disc space-y-1 pl-6 font-mono text-sm">
              {lesson.cheatSheet.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Section>

          <NotesPanel pageId={`lesson:${lesson.id}`} />
        </div>
      </article>
    </div>
  );
}
