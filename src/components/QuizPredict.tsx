import { ChoiceQuiz } from './QuizShell';
import type { QuizChoice } from './types';

export default function QuizPredict({ quiz, quizId }: { quiz: QuizChoice; quizId?: string }) {
  return <ChoiceQuiz quiz={quiz} quizId={quizId} label="Predict the output" />;
}
