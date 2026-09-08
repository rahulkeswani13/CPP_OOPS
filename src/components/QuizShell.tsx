import { useState } from 'react';
import type { ReactNode } from 'react';
import CodeBlock from './CodeBlock';
import { markQuizAnswered } from '../progress';
import type { QuizChoice, QuizResultHandler } from './types';

interface QuizShellProps {
  label: string;
  prompt: string;
  answered: boolean;
  correct: boolean | null;
  explanation: string;
  onReset: () => void;
  children: ReactNode;
}

// Shared quiz frame: format badge, prompt, feedback + explanation reveal.
// Feedback is announced via aria-live; motion handled by the global
// prefers-reduced-motion rule in tokens.css.
export default function QuizShell({
  label,
  prompt,
  answered,
  correct,
  explanation,
  onReset,
  children,
}: QuizShellProps) {
  return (
    <section
      aria-label={label}
      className="rounded-[var(--radius)] border border-line bg-raised p-4 sm:p-5"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-mid">
        {label}
      </p>
      <p className="mt-2 font-medium">{prompt}</p>
      <div className="mt-3">{children}</div>
      {answered ? (
        <div className="mt-4 border-t border-line pt-3" aria-live="polite">
          <p
            role="status"
            className={
              correct === true
                ? 'font-semibold text-accent'
                : 'font-semibold text-danger'
            }
          >
            {correct === true
              ? 'Correct.'
              : 'Not quite — read the note below, then try again.'}
          </p>
          <p className="mt-1 text-mid">{explanation}</p>
          <button
            type="button"
            onClick={onReset}
            className="mt-3 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-line px-4"
          >
            Try again
          </button>
        </div>
      ) : null}
    </section>
  );
}

const OPTION_BASE =
  'block w-full min-h-[44px] rounded-[var(--radius)] border px-4 py-3 text-left disabled:cursor-default';

// Shared single-answer (options-as-buttons) interaction used by the MCQ,
// predict-output, and bug-spot formats. Locks on answer, reveals the
// explanation, offers reset.
export function ChoiceQuiz({
  quiz,
  label,
  quizId,
  onResult,
}: {
  quiz: QuizChoice;
  label: string;
  quizId?: string;
  onResult?: QuizResultHandler;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = answered ? selected === quiz.answerIndex : null;

  function answer(i: number): void {
    setSelected(i);
    if (quizId !== undefined) markQuizAnswered(quizId);
    onResult?.(i === quiz.answerIndex);
  }

  return (
    <QuizShell
      label={label}
      prompt={quiz.prompt}
      answered={answered}
      correct={correct}
      explanation={quiz.explanation}
      onReset={() => setSelected(null)}
    >
      {quiz.code !== undefined ? (
        <div className="mb-3">
          <CodeBlock code={quiz.code} />
        </div>
      ) : null}
      <div role="group" aria-label="Answer options" className="grid gap-2">
        {quiz.options.map((option, i) => {
          const isAnswer = answered && i === quiz.answerIndex;
          const isWrongPick =
            answered && i === selected && i !== quiz.answerIndex;
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => answer(i)}
              aria-pressed={selected === i}
              className={[
                OPTION_BASE,
                isAnswer
                  ? 'border-accent'
                  : isWrongPick
                    ? 'border-danger'
                    : 'border-line',
              ].join(' ')}
            >
              {option}
            </button>
          );
        })}
      </div>
    </QuizShell>
  );
}
