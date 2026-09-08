import { ChoiceQuiz } from './QuizShell';
import type { QuizChoice } from './types';

export default function QuizBugspot({ quiz, quizId }: { quiz: QuizChoice; quizId?: string }) {
  return <ChoiceQuiz quiz={quiz} quizId={quizId} label="Spot the bug" />;
}
