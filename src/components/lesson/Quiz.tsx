"use client";
/**
 * A short quiz. The student picks an answer and checks it, one question at a time.
 * Wrong answers go to the mistake notebook and come back later for review.
 * The best score is saved, and finishing the quiz counts as practice for the streak.
 */
import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/content/lessonSchema";
import { today } from "@/lib/dates";
import { recordQuizScore, saveMistake } from "@/storage/store";
import { update, useHydrated, useSaved } from "@/storage/useSaved";

export function Quiz({ lessonId, questions }: { lessonId: string; questions: QuizQuestion[] }) {
  const hydrated = useHydrated();
  const best = useSaved().progress[lessonId]?.quizBest;
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState<boolean[]>(() => questions.map(() => false));
  const [finished, setFinished] = useState(false);

  const correctCount = questions.filter((q, i) => checked[i] && picked[i] === q.answer).length;
  const allChecked = checked.every(Boolean);

  const check = (i: number) => {
    const q = questions[i]!;
    const choice = picked[i];
    if (choice === null || choice === undefined) return;
    setChecked((c) => c.map((v, k) => (k === i ? true : v)));
    if (choice !== q.answer) {
      update(
        (d) =>
          saveMistake(d, { id: `quiz:${lessonId}:${i}`, source: `quiz:${lessonId}`, question: q.q, yourAnswer: q.options[choice]!, correct: q.options[q.answer]! }, today()),
        { activity: true },
      );
    }
  };

  const finish = () => {
    setFinished(true);
    update((d) => recordQuizScore(d, lessonId, (correctCount / questions.length) * 100), { activity: true });
  };

  const restart = () => {
    setPicked(questions.map(() => null));
    setChecked(questions.map(() => false));
    setFinished(false);
  };

  return (
    <div className="space-y-4">
      {hydrated && best !== undefined && <p className="text-sm text-muted">Your best score so far: {best}%.</p>}
      <ol className="space-y-4">
        {questions.map((q, i) => {
          const isChecked = checked[i];
          const right = isChecked && picked[i] === q.answer;
          return (
            <li key={i} className="rounded-xl border border-line bg-card p-4">
              <fieldset disabled={isChecked}>
                <legend className="font-semibold">
                  {i + 1}. {q.q}
                </legend>
                <div className="mt-3 grid gap-2">
                  {q.options.map((opt, k) => {
                    const isAnswer = isChecked && k === q.answer;
                    const isWrongPick = isChecked && k === picked[i] && k !== q.answer;
                    return (
                      <label
                        key={k}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                          isAnswer ? "border-s-done" : isWrongPick ? "border-s-changed" : picked[i] === k ? "border-accent" : "border-line"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${lessonId}-${i}`}
                          checked={picked[i] === k}
                          onChange={() => setPicked((p) => p.map((v, j) => (j === i ? k : v)))}
                          className="mt-1"
                        />
                        <span className="flex-1">{opt}</span>
                        {isAnswer && <span className="text-xs font-semibold text-s-done">✓ correct answer</span>}
                        {isWrongPick && <span className="text-xs font-semibold text-s-changed">✗ your answer</span>}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {!isChecked ? (
                <button
                  type="button"
                  onClick={() => check(i)}
                  disabled={picked[i] === null}
                  className="mt-3 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent disabled:opacity-40"
                >
                  Check answer
                </button>
              ) : (
                <div role="status" className="mt-3 flex items-start gap-2 text-sm">
                  {right ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-s-done" aria-hidden /> : <XCircle size={18} className="mt-0.5 shrink-0 text-s-changed" aria-hidden />}
                  <p>
                    <span className="font-semibold">{right ? "Correct. " : "Not quite. "}</span>
                    {q.why}
                    {!right && " This question was saved in your mistake notebook for review."}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {allChecked && !finished && (
        <button type="button" onClick={finish} className="rounded-lg bg-accent px-4 py-2 font-semibold text-on-accent">
          See my score
        </button>
      )}
      {finished && (
        <div role="status" className="rounded-xl border border-line bg-card p-4">
          <p className="text-lg font-bold">
            You got {correctCount} of {questions.length} right.
          </p>
          <p className="mt-1 text-sm text-muted">
            {correctCount === questions.length
              ? "Every answer was right. Come back in a few days to check that you still remember."
              : "Read the explanations above, then try again. Wrong answers will come back for review."}
          </p>
          <button type="button" onClick={restart} className="mt-3 rounded-lg border border-line px-4 py-2 text-sm font-semibold">
            Try the quiz again
          </button>
        </div>
      )}
    </div>
  );
}
