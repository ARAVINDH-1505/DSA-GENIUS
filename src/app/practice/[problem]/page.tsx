import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Brain, Search } from "lucide-react";
import { getProblemEntry, loadAllLessons } from "@/content/lessons";
import { getGroup } from "@/lib/content";
import { highlightProgram } from "@/lib/highlight";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { NotesPanel } from "@/components/ui/NotesPanel";
import { HintLadder } from "@/components/practice/HintLadder";
import { ProblemActions } from "@/components/practice/ProblemActions";
import { CodeTabs } from "@/components/lesson/CodeTabs";
import { CodeRunner } from "@/components/runner/CodeRunner";
import { browserTests } from "@/content/browserTests";
import { LANGUAGES } from "@/content/lessonSchema";
import { IO_STARTERS, starterCode } from "@/runner/starter";

type Params = { problem: string };

export function generateStaticParams(): Params[] {
  return loadAllLessons().flatMap((e) => e.problems.map((p) => ({ problem: p.problem.id })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const e = getProblemEntry((await params).problem);
  return e ? { title: e.problem.title, description: e.problem.statement.slice(0, 150) } : {};
}

const DIFFICULTY = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;

export default async function ProblemPage({ params }: { params: Promise<Params> }) {
  const entry = getProblemEntry((await params).problem);
  if (!entry) notFound();
  const { problem, lessonEntry } = entry;
  const lesson = lessonEntry.lesson;
  const group = getGroup(lesson.group)!;
  const code = await highlightProgram(entry.dir, problem.program);
  const w = problem.walkthrough;
  const tests = browserTests(entry.dir, problem.program);
  const sig = problem.program.signature;
  const starters =
    problem.program.kind === "io" || !sig
      ? IO_STARTERS
      : (Object.fromEntries(LANGUAGES.map((l) => [l, starterCode(sig, l)])) as Record<(typeof LANGUAGES)[number], string>);

  const steps: [string, React.ReactNode][] = [
    ["Restate the problem", <p key="r">{w.restate}</p>],
    [
      "Small examples and edge cases",
      <div key="e">
        <ul className="list-disc pl-5">
          {w.smallExamples.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="mt-2 font-medium">Edge cases:</p>
        <ul className="list-disc pl-5">
          {w.edgeCases.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>,
    ],
    [
      "Brute force first",
      <p key="b">
        {w.bruteForce.idea} <span className="font-medium">Cost: {w.bruteForce.cost}</span>
      </p>,
    ],
    ["What work is repeated or wasted?", <p key="w">{w.wastedWork}</p>],
    ["Match a known pattern", <p key="p">{w.pattern}</p>],
    [
      "Improve step by step",
      <ol key="i" className="list-decimal pl-5">
        {w.improveSteps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>,
    ],
    [
      "Dry run on paper",
      <div key="d" className="overflow-x-auto">
        <table className="w-full text-sm">
          <tbody>
            {w.dryRun.map((r) => (
              <tr key={r.step} className="border-t border-line first:border-0">
                <th scope="row" className="py-1 pr-3 text-left font-medium">
                  {r.step}
                </th>
                <td className="py-1 font-mono">{r.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>,
    ],
    ["Write the code", <p key="c">The full code in every language is in the solution, below the hints. Try to write it yourself first.</p>],
    [
      "Test it",
      <ul key="t" className="list-disc pl-5">
        {w.testPlan.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>,
    ],
    [
      "State the cost",
      <p key="s">
        Time <span className="font-mono">{w.complexity.time}</span>, space <span className="font-mono">{w.complexity.space}</span>. {w.complexity.reason}
      </p>,
    ],
  ];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={`/learn/${group.id}/`} className="hover:text-ink">
          {group.title}
        </Link>{" "}
        /{" "}
        <Link href={`/learn/${group.id}/${lesson.id}/#practice`} className="hover:text-ink">
          {lesson.title}
        </Link>
      </nav>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-2">{DIFFICULTY[problem.difficulty]}</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{problem.title}</h1>
        </div>
        <BookmarkButton id={`problem:${problem.id}`} title={problem.title} href={`/practice/${problem.id}/`} />
      </div>

      <section aria-labelledby="statement" className="mt-6">
        <h2 id="statement" className="sr-only">
          Problem
        </h2>
        <p className="text-lg">{problem.statement}</p>
        <div className="mt-4 space-y-3">
          {problem.examples.map((ex, i) => (
            <div key={i} className="rounded-xl border border-line bg-card p-4">
              <p className="text-sm font-semibold">Example {i + 1}</p>
              <p className="mt-1 whitespace-pre-wrap font-mono text-sm">Input: {ex.input}</p>
              <p className="whitespace-pre-wrap font-mono text-sm">Output: {ex.output}</p>
              <p className="mt-1 text-sm text-muted">{ex.explain}</p>
            </div>
          ))}
        </div>
        <h3 className="mt-4 font-semibold">Limits</h3>
        <ul className="mt-1 list-disc pl-6 text-sm">
          {problem.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className="mt-4">
          <ProblemActions problemId={problem.id} />
        </div>
      </section>

      <section aria-labelledby="try" className="mt-10">
        <h2 id="try" className="text-2xl font-bold">
          Try it yourself
        </h2>
        <p className="mb-3 mt-1 text-muted">
          Write your answer below and run the tests. Python and JavaScript run inside your browser. Your code is saved only in this
          browser.
        </p>
        <CodeRunner storageKey={`problem:${problem.id}`} languages={["python", "js", "c", "java"]} starters={starters} tests={tests} problemId={problem.id} />
      </section>

      <section aria-labelledby="hints" className="mt-10">
        <h2 id="hints" className="text-2xl font-bold">
          Hints
        </h2>
        <p className="mb-3 mt-1 text-muted">Try the problem after each hint. Open the next one only when you are stuck.</p>
        <HintLadder
          problemId={problem.id}
          hints={problem.hints}
          solution={
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xl font-bold">
                  <Brain size={20} aria-hidden /> Think like a genius: the full walkthrough
                </h3>
                <ol className="space-y-3">
                  {steps.map(([title, body], i) => (
                    <li key={title} className="rounded-xl border border-line bg-card p-4">
                      <p className="text-sm font-bold text-accent-2">
                        Step {i + 1}: {title}
                      </p>
                      <div className="mt-1">{body}</div>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="mb-3 text-xl font-bold">Solution code</h3>
                <CodeTabs programs={[{ id: problem.program.id, title: problem.program.title, code }]} />
              </div>
              <div>
                <h3 className="mb-2 text-xl font-bold">Why not other approaches?</h3>
                <ul className="space-y-2">
                  {problem.whyNotOthers.map((o) => (
                    <li key={o.approach} className="rounded-xl border border-line bg-card p-3">
                      <span className="font-semibold">{o.approach}: </span>
                      {o.reason}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border-2 border-s-done bg-card p-4">
                <h3 className="flex items-center gap-2 font-bold">
                  <Search size={18} aria-hidden /> How to spot this pattern next time
                </h3>
                <p className="mt-1">{problem.spotNextTime}</p>
              </div>
              <div>
                <h3 className="mb-2 text-xl font-bold">Follow-up questions an interviewer might ask</h3>
                <ul className="list-disc space-y-1 pl-6">
                  {problem.followUps.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            </div>
          }
        />
      </section>

      <div className="mt-10">
        <NotesPanel pageId={`problem:${problem.id}`} />
      </div>
    </article>
  );
}
