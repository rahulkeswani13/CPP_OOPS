// Local quiz + lesson AST types.
//
// A sibling agent owns `src/lessons/types.ts` + `src/lessons/parse.ts`.
// These names are kept IDENTICAL to that spec so components can switch their
// import path to '../lessons/types' later with no other changes:
//   QuizBase { format, prompt, explanation }
//   QuizChoice extends QuizBase { options: string[], answerIndex: number, code?: string }
//   QuizMatching extends QuizBase { pairs: { left: string, right: string }[] }
//   QuizOrdering extends QuizBase { steps: string[] } (true order)
// Lesson AST extras (Lesson, LessonSection, SourceLink, QuizScenario) follow
// the plan in `.hermes/plans/2026-09-07_190500-cpp-oops-explainer-site.md`:
// sections L1..L4 with inline quizzes + visible source links.

export interface QuizBase {
  id?: string
  format: string;
  prompt: string;
  explanation: string;
}

export interface QuizChoice extends QuizBase {
  options: string[];
  answerIndex: number;
  code?: string;
}

export interface QuizMatching extends QuizBase {
  pairs: { left: string; right: string }[];
}

export interface QuizOrdering extends QuizBase {
  steps: string[];
}

export interface QuizFillblank extends QuizBase {
  answer: string;
  distractors?: string[];
  code?: string;
}

export interface QuizCodeorder extends QuizBase {
  steps: string[];
}

export interface QuizScenario extends QuizBase {
  options: string[];
  answerIndexes: number[];
  code?: string;
}

export type Quiz =
  | QuizChoice
  | QuizMatching
  | QuizOrdering
  | QuizScenario
  | QuizFillblank
  | QuizCodeorder;

/** Graded-submission callback: fired with the correctness of each submit/reset
 *  cycle. Curriculum pages use it for correct-only completion; other topics
 *  ignore it and keep attempt-based behavior. */
export type QuizResultHandler = (correct: boolean) => void;

export interface SourceLink {
  title: string;
  url: string;
}

export type SectionLevel = 'L1' | 'L2' | 'L3' | 'L4';

export type LessonContentBlock =
  | { kind: 'prose'; heading: string; body: string[]; codeBlocks: { after: number; code: string }[]; sources: SourceLink[] }
  | { kind: 'quiz'; quiz: Quiz; index: number };

export interface LessonSection {
  blocks?: LessonContentBlock[];
  level: SectionLevel;
  heading: string;
  body: string[];
  quizzes: Quiz[];
  sources: SourceLink[];
  /** Read-only snippets lifted out of the prose, with the count of body
   *  paragraphs that precede each one. Rendered via CodeBlock. */
  codeBlocks: { after: number; code: string }[];
}

export interface Lesson {
  slug: string;
  title: string;
  sections: LessonSection[];
  progressKey?: string;
  objectives?: string[];
}
