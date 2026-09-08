import { ChoiceQuiz } from './QuizShell';
import type { QuizChoice } from './types';

export default function QuizMcq({ quiz, quizId }: { quiz: QuizChoice; quizId?: string }) {
  return <ChoiceQuiz quiz={quiz} quizId={quizId} label="Multiple choice" />;
}
