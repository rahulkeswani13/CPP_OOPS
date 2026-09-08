import QuizOrdering from './QuizOrdering';
import type { QuizCodeorder } from './types';

// Rearrange code lines into the correct order: the ordering interaction
// with steps rendered monospace. `steps` holds the TRUE order.
export default function QuizCodeorder({
  quiz,
  quizId,
}: {
  quiz: QuizCodeorder;
  quizId?: string;
}) {
  return (
    <QuizOrdering quiz={quiz} label="Code order" monospace quizId={quizId} />
  );
}
