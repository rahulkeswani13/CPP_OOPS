import { useState } from 'react';
import QuizShell from './QuizShell';
import { markQuizAnswered } from '../progress';
import type { QuizMatching, QuizResultHandler } from './types';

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

const BTN =
  'block w-full min-h-[44px] rounded-[var(--radius)] border px-4 py-3 text-left disabled:cursor-default disabled:opacity-60';

// Two-column pick-pairs: tap a left item, then its right match.
// Clicking a matched left item unmatches it. "Check pairs" locks the
// answer and reveals the explanation.
export default function QuizMatching({
  quiz,
  quizId,
  onResult,
}: {
  quiz: QuizMatching;
  quizId?: string;
  onResult?: QuizResultHandler;
}) {
  const count = quiz.pairs.length;
  const [rightOrder, setRightOrder] = useState<number[]>(() =>
    shuffledIndices(count),
  );
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<Array<number | null>>(() =>
    Array<number | null>(count).fill(null),
  );
  const [submitted, setSubmitted] = useState(false);

  const usedRight = new Set<number>();
  for (const r of matched) {
    if (r !== null) usedRight.add(r);
  }
  const allMatched = matched.every((r) => r !== null);
  const wrongLefts = submitted
    ? matched
        .map((r, l) => (r === l ? -1 : l))
        .filter((l) => l >= 0)
    : [];
  const correct = submitted ? wrongLefts.length === 0 : null;

  function pickLeft(i: number): void {
    if (submitted) return;
    if ((matched[i] ?? null) !== null) {
      setMatched((prev) => prev.map((r, li) => (li === i ? null : r)));
      return;
    }
    setSelectedLeft((prev) => (prev === i ? null : i));
  }

  function pickRight(rightIdx: number): void {
    if (submitted || selectedLeft === null || usedRight.has(rightIdx)) return;
    const left = selectedLeft;
    setMatched((prev) => prev.map((r, li) => (li === left ? rightIdx : r)));
    setSelectedLeft(null);
  }

  function reset(): void {
    setMatched(Array<number | null>(count).fill(null));
    setSelectedLeft(null);
    setSubmitted(false);
    setRightOrder(shuffledIndices(count));
  }

  return (
    <QuizShell
      label="Matching"
      prompt={quiz.prompt}
      answered={submitted}
      correct={correct}
      explanation={quiz.explanation}
      onReset={reset}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm text-mid" id="matching-left-label">
            Items — select one, then pick its match
          </p>
          <ul
            aria-labelledby="matching-left-label"
            className="grid gap-2"
          >
            {quiz.pairs.map((pair, i) => {
              const m = matched[i] ?? null;
              const isSelected = selectedLeft === i && !submitted;
              const wrong = submitted && m !== null && m !== i;
              const right = submitted && m !== null && m === i;
              return (
                <li key={i}>
                  <button
                    type="button"
                    disabled={submitted}
                    onClick={() => pickLeft(i)}
                    aria-pressed={selectedLeft === i}
                    className={[
                      BTN,
                      wrong
                        ? 'border-danger'
                        : right || isSelected
                          ? 'border-accent'
                          : 'border-line',
                    ].join(' ')}
                    style={
                      isSelected
                        ? {
                            backgroundColor:
                              'color-mix(in srgb, var(--accent) 14%, transparent)',
                          }
                        : undefined
                    }
                  >
                    <span>{pair.left}</span>
                    {m !== null ? (
                      <span className="mt-1 block text-sm text-mid">
                        → {(quiz.pairs[m] as { right: string }).right}
                      </span>
                    ) : null}
                    {submitted ? (
                      <span aria-hidden="true">
                        {right ? ' ✓' : ' ✗'}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-sm text-mid" id="matching-right-label">
            Matches
          </p>
          <ul aria-labelledby="matching-right-label" className="grid gap-2">
            {rightOrder.map((rightIdx) => (
              <li key={rightIdx}>
                <button
                  type="button"
                  disabled={submitted || usedRight.has(rightIdx)}
                  onClick={() => pickRight(rightIdx)}
                  className={BTN}
                >
                  {(quiz.pairs[rightIdx] as { right: string }).right}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {!submitted ? (
        <button
          type="button"
          disabled={!allMatched}
          onClick={() => {
            setSubmitted(true);
            if (quizId !== undefined) markQuizAnswered(quizId);
            onResult?.(matched.every((r, l) => r === l));
          }}
          className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-line px-4 disabled:opacity-60"
        >
          Check pairs
        </button>
      ) : null}
    </QuizShell>
  );
}
