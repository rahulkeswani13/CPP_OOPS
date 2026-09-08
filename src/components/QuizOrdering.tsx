import { useState } from 'react';
import QuizShell from './QuizShell';
import { markQuizAnswered } from '../progress';
import type { QuizOrdering, QuizResultHandler } from './types';

function shuffledIndices(n: number): number[] {
  const arr: number[] = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i] as number;
    arr[i] = arr[j] as number;
    arr[j] = tmp;
  }
  return arr;
}

// Reorder shuffled steps into the true sequence with up/down buttons,
// then check. `steps` holds the TRUE order; the quiz starts shuffled.
// `monospace` renders steps as code (used by the codeorder format);
// `quizId` records the first answer in the progress store.
export default function QuizOrdering({
  quiz,
  label = 'Ordering',
  monospace = false,
  quizId,
  onResult,
}: {
  quiz: QuizOrdering;
  label?: string;
  monospace?: boolean;
  quizId?: string;
  onResult?: QuizResultHandler;
}) {
  const [order, setOrder] = useState<number[]>(() =>
    shuffledIndices(quiz.steps.length),
  );
  const [initial] = useState<number[]>(order);
  const [submitted, setSubmitted] = useState(false);

  const correct = submitted
    ? order.every((stepIdx, pos) => stepIdx === pos)
    : null;

  function move(pos: number, dir: -1 | 1): void {
    if (submitted) return;
    const next = pos + dir;
    if (next < 0 || next >= order.length) return;
    setOrder((prev) => {
      const copy = [...prev];
      const a = copy[pos] as number;
      copy[pos] = copy[next] as number;
      copy[next] = a;
      return copy;
    });
  }

  function reset(): void {
    setOrder(initial);
    setSubmitted(false);
  }

  return (
    <QuizShell
      label={label}
      prompt={quiz.prompt}
      answered={submitted}
      correct={correct}
      explanation={quiz.explanation}
      onReset={reset}
    >
      <ol aria-label="Steps in current order" className="grid gap-2">
        {order.map((stepIdx, pos) => {
          const step = quiz.steps[stepIdx] as string;
          const right = submitted && stepIdx === pos;
          const wrong = submitted && stepIdx !== pos;
          return (
            <li
              key={stepIdx}
              className={[
                'flex items-center gap-2 rounded-[var(--radius)] border px-3 py-2',
                right
                  ? 'border-accent'
                  : wrong
                    ? 'border-danger'
                    : 'border-line',
              ].join(' ')}
            >
              <span
                aria-hidden="true"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-sm font-bold text-mid"
              >
                {pos + 1}
              </span>
              {monospace ? (
                <code className="flex-1 overflow-x-auto font-mono text-[0.9em]">
                  {step}
                </code>
              ) : (
                <span className="flex-1">{step}</span>
              )}
              <span className="flex gap-1" role="group" aria-label={`Reorder step: ${step}`}>
                <button
                  type="button"
                  disabled={submitted || pos === 0}
                  onClick={() => move(pos, -1)}
                  aria-label={`Move "${step}" up`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-line disabled:opacity-40"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={submitted || pos === order.length - 1}
                  onClick={() => move(pos, 1)}
                  aria-label={`Move "${step}" down`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-line disabled:opacity-40"
                >
                  ↓
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      {!submitted ? (
        <button
          type="button"
          onClick={() => {
            setSubmitted(true);
            if (quizId !== undefined) markQuizAnswered(quizId);
            onResult?.(order.every((stepIdx, pos) => stepIdx === pos));
          }}
          className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-line px-4"
        >
          Check order
        </button>
      ) : null}
    </QuizShell>
  );
}
