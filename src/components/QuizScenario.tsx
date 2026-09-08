import { useState } from 'react';
import CodeBlock from './CodeBlock';
import QuizShell from './QuizShell';
import { markQuizAnswered } from '../progress';
import type { QuizScenario, QuizResultHandler } from './types';

// Design-tradeoff dilemma: toggle every option that applies, then submit.
// The answer is correct only when the picked set exactly matches.
export default function QuizScenario({
  quiz,
  quizId,
  onResult,
}: {
  quiz: QuizScenario;
  quizId?: string;
  onResult?: QuizResultHandler;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);

  function toggle(i: number): void {
    if (submitted) return;
    setSelected((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
    );
  }

  const answer = [...quiz.answerIndexes].sort((a, b) => a - b);
  const picked = [...selected].sort((a, b) => a - b);
  const correct = submitted
    ? picked.length === answer.length &&
      picked.every((v, i) => v === answer[i])
    : null;

  function reset(): void {
    setSelected([]);
    setSubmitted(false);
  }

  return (
    <QuizShell
      label="Scenario"
      prompt={quiz.prompt}
      answered={submitted}
      correct={correct}
      explanation={quiz.explanation}
      onReset={reset}
    >
      {quiz.code !== undefined ? (
        <div className="mb-3">
          <CodeBlock code={quiz.code} />
        </div>
      ) : null}
      <div role="group" aria-label="Scenario options" className="grid gap-2">
        {quiz.options.map((option, i) => {
          const on = selected.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={submitted}
              onClick={() => toggle(i)}
              aria-pressed={on}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-[var(--radius)] border border-line px-4 py-3 text-left disabled:cursor-default"
            >
              <span
                aria-hidden="true"
                className={[
                  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                  on ? 'border-accent' : 'border-line',
                ].join(' ')}
              >
                {on ? (
                  <span className="block h-3 w-3 rounded-sm bg-accent" />
                ) : null}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
      {!submitted ? (
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={() => {
            setSubmitted(true);
            if (quizId !== undefined) markQuizAnswered(quizId);
            onResult?.(
              picked.length === answer.length &&
                picked.every((v, i) => v === answer[i]),
            );
          }}
          className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-line px-4 disabled:opacity-60"
        >
          Submit choices
        </button>
      ) : null}
    </QuizShell>
  );
}
