import QuizOrdering from './QuizOrdering';
import type { QuizCodeorder, QuizResultHandler } from './types';

// Rearrange code lines into the correct order: the ordering interaction
// with steps rendered monospace. `steps` holds the TRUE order.
export default function QuizCodeorder({
  quiz,
  quizId,
  onResult,
}: {
  quiz: QuizCodeorder;
  quizId?: string;
  onResult?: QuizResultHandler;
}) {
  return (
    <QuizOrdering quiz={quiz} label="Code order" monospace quizId={quizId} onResult={onResult} />
  );
}
