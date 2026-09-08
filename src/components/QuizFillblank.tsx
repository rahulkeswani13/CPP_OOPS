import { useState } from 'react';
import CodeBlock from './CodeBlock';
import QuizShell from './QuizShell';
import { markQuizAnswered } from '../progress';
import type { QuizFillblank, QuizResultHandler } from './types';

// Type-the-missing-word: free-text input graded leniently
// (trim + case-insensitive) against the exact `- [x]` answer.
export default function QuizFillblank({
  quiz,
  quizId,
  onResult,
}: {
  quiz: QuizFillblank;
  quizId?: string;
  onResult?: QuizResultHandler;
}) {
  const [value, setValue] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const correct = submitted
    ? value.trim().toLowerCase() === quiz.answer.trim().toLowerCase()
    : null;

  function check(): void {
    setSubmitted(true);
    if (quizId !== undefined) markQuizAnswered(quizId);
    onResult?.(
      value.trim().toLowerCase() === quiz.answer.trim().toLowerCase(),
    );
  }

  function reset(): void {
    setValue('');
    setSubmitted(false);
  }

  return (
    <QuizShell
      label="Fill in the blank"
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
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="fillblank-answer" className="sr-only">
          Missing word
        </label>
        <input
          id="fillblank-answer"
          type="text"
          value={value}
          disabled={submitted}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.trim() !== '') check();
          }}
          autoComplete="off"
          spellCheck={false}
          placeholder="Type the missing word"
          className="min-h-[44px] flex-1 rounded-[var(--radius)] border border-line bg-base px-4 py-3 disabled:opacity-60"
        />
        {!submitted ? (
          <button
            type="button"
            disabled={value.trim() === ''}
            onClick={check}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius)] border border-line px-4 disabled:opacity-60"
          >
            Check
          </button>
        ) : null}
      </div>
    </QuizShell>
  );
}
