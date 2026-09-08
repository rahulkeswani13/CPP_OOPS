import { ChoiceQuiz } from './QuizShell';
import type { QuizChoice, QuizResultHandler } from './types';

export default function QuizPredict({ quiz, quizId, onResult }: { quiz: QuizChoice; quizId?: string; onResult?: QuizResultHandler }) {
  return <ChoiceQuiz quiz={quiz} quizId={quizId} onResult={onResult} label="Predict the output" />;
}
