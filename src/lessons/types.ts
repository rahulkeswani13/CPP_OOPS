// Lesson AST — shared contract for the lesson pipeline.
//
// lessons/*.md (frontmatter + ## L1..L4 body) -> parseLesson() -> Lesson.
// validateLesson() enforces the LESSON CONTRACT; quiz components and topic
// screens render from Lesson. Do not invent variants: quiz formats, caps,
// and block shapes below mirror the contract text exactly.

/** The eight quiz formats. Fixed set — no variants. */
export type QuizFormat =
  | 'mcq'
  | 'predict'
  | 'bugspot'
  | 'matching'
  | 'ordering'
  | 'scenario'
  | 'fillblank'
  | 'codeorder'

export const QUIZ_FORMATS: readonly QuizFormat[] = [
  'mcq',
  'predict',
  'bugspot',
  'matching',
  'ordering',
  'scenario',
  'fillblank',
  'codeorder',
]

/** Copy caps from the contract. */
export const MAX_PROMPT_CHARS = 280
export const MAX_EXPLANATION_CHARS = 200
/** Read-only snippet cap for ```cpp fences inside quizzes. */
export const MAX_CODE_LINES = 12
/** Minimum `**Sources:**` links per `### section:` block. */
export const MIN_SOURCES = 2
/** Minimum pairs for matching / steps for ordering / steps for codeorder. */
export const MIN_MATCHING_PAIRS = 3
export const MIN_ORDERING_STEPS = 3
export const MIN_CODEORDER_STEPS = 3
/** Marker a fillblank prompt must contain. */
export const FILLBLANK_MARKER = '____'
/** Exact quiz-block count required per ## L1..L4 level (warnings, not errors). */
export const QUIZZES_PER_LEVEL = 10
/** Lesson ids exempt from the per-level density rule. */
export const DENSITY_EXEMPT_IDS: readonly string[] = ['template-note']

export interface LessonFrontmatter {
  id: string
  title: string
  order: number
  objectives: string[]
  revision?: string
  layout?: 'interleaved'
  quiz_policy?: 'objective-coverage'
  /** 'extended' doubles prompt/explanation caps for L3–L4 quizzes (560/400). */
  caps?: 'extended'
}

export interface SourceLink {
  label: string
  url: string
}

/** A `### section: <title>` prose block with its inline source links. */
export interface ProseSection {
  title: string
  body: string
  sources: SourceLink[]
}

/** One `- [ ]` / `- [x]` option of an option-style quiz. */
export interface QuizOption {
  text: string
  correct: boolean
}

interface QuizBase {
  /** Optional stable author-provided ID; required for revised lessons. */
  id?: string
  /** Prompt from the `### quiz:<format>: <prompt>` header (<=280 chars). */
  prompt: string
  /** 1-based line number of the quiz header in the source file. */
  line: number
}

/** mcq / predict / bugspot / scenario: options + `> explanation`. */
export interface OptionQuiz extends QuizBase {
  format: 'mcq' | 'predict' | 'bugspot' | 'scenario'
  options: QuizOption[]
  explanation: string
  /** ```cpp snippet (required for predict/bugspot, <=12 lines). */
  code: string | null
}

/** matching: `- term => definition` pairs (>=3). */
export interface MatchingQuiz extends QuizBase {
  format: 'matching'
  pairs: { term: string; definition: string }[]
  explanation?: string
}

/** ordering: numbered steps in TRUE order (>=3). */
export interface OrderingQuiz extends QuizBase {
  format: 'ordering'
  steps: string[]
  explanation?: string
}

/** fillblank: prompt contains ____, one exact `- [x]` answer, `> explanation`. */
export interface FillblankQuiz extends QuizBase {
  format: 'fillblank'
  /** Exact answer (the single `- [x]` option); graded case-insensitively after trim. */
  answer: string
  /** Optional `- [ ]` distractors; ignored at render. */
  distractors: string[]
  explanation: string
  /** Optional single ```cpp snippet (<=12 lines). */
  code: string | null
}

/** codeorder: numbered code lines in TRUE order (>=3). Monospace ordering. */
export interface CodeorderQuiz extends QuizBase {
  format: 'codeorder'
  steps: string[]
  explanation?: string
}

export type Quiz = OptionQuiz | MatchingQuiz | OrderingQuiz | FillblankQuiz | CodeorderQuiz

export type LessonBlock =
  | { kind: 'prose'; section: ProseSection }
  | { kind: 'quiz'; quiz: Quiz }

/** One `## Ln` level: prose sections plus inline quizzes, in file order. */
export interface LessonLevel {
  level: 1 | 2 | 3 | 4
  sections: ProseSection[]
  quizzes: Quiz[]
  blocks: LessonBlock[]
}

export interface Lesson {
  frontmatter: LessonFrontmatter
  levels: LessonLevel[]
}

/** One contract violation. `line` is 1-based when known.
 * Density (`quiz-density`) findings are `warning`s and never fail validation;
 * everything else is an `error`. */
export interface ValidationIssue {
  rule: string
  message: string
  line: number | null
  severity: 'error' | 'warning'
}
