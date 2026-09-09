// Shared topic curriculum policy, enforced as errors (not warnings).
//
// - Every L1–L4 page needs learning units with stable IDs and 1:1 prose/quiz pairing.
// - Practice needs registered exercises, starter, solution, README and meaningful
//   wrong fixes (or a note explaining why none is useful). Counts are flexible.
// - Every exercise directory must be registered in the topic's practice
//   registry (e.g. src/practice/raii.ts) so the practice page renders it.
//
// Pure and browser-safe: filesystem reads happen in
// scripts/validate-{raii,primer}-curriculum.ts, which feed this function plain
// data. Vitest covers the policy directly. Per-topic entry points in
// ./validate.ts (RAII) and ./validate-primer.ts (primer) are thin aliases
// over validateTopicCurriculum so both npm scripts stay working.

import { adaptLesson } from '../lessons/adapt.ts'
import { buildLesson } from '../lessons/parse.ts'
import { buildLearningUnits } from './topic.ts'

export interface CurriculumIssue {
  rule: string
  message: string
}

export interface CurriculumInputs {
  /** Raw text of the topic's lesson markdown. */
  raw: string
  /** Exercise directory names under practice/<topic> (excluding support). */
  exerciseDirs: string[]
  /** File names per exercise directory. */
  exerciseFiles: Record<string, string[]>
  /** Directory names registered in the topic's practice registry. */
  registered: string[]
}

export interface TopicValidatorConfig {
  /** Lesson file name for messages, e.g. `04-raii.md`. */
  lessonFile: string
  /** Practice directory under `practice/`, e.g. `raii`. */
  practiceDir: string
  /** Practice registry path for messages, e.g. `src/practice/raii.ts`. */
  registryFile: string
}

const REQUIRED_EXERCISE_FILES = ['starter.cpp', 'solution.cpp', 'README.md'] as const

export function validateTopicCurriculum(
  inputs: CurriculumInputs,
  config: TopicValidatorConfig,
): CurriculumIssue[] {
  const issues: CurriculumIssue[] = []
  const fail = (rule: string, message: string): void => {
    issues.push({ rule, message })
  }

  // --- Learning units -------------------------------------------------------
  const { lesson, issues: parseIssues } = buildLesson(inputs.raw)
  for (const issue of parseIssues) {
    if (issue.severity !== 'warning') {
      fail(issue.rule, `${config.lessonFile}${issue.line === null ? '' : `:${issue.line}`} ${issue.message}`)
    }
  }
  if (lesson !== null) {
    const { issues: buildIssues } = buildLearningUnits(adaptLesson(lesson))
    for (const message of buildIssues) fail('curriculum-units', message)
  }

  // --- Practice exercises ---------------------------------------------------
  const dirs = [...inputs.exerciseDirs].sort()
  if (dirs.length === 0) {
    fail('curriculum-practice', 'practice needs at least one exercise')
  }
  for (const dir of dirs) {
    const files = inputs.exerciseFiles[dir] ?? []
    for (const file of REQUIRED_EXERCISE_FILES) {
      if (!files.includes(file)) {
        fail('curriculum-practice', `practice/${dir} is missing ${file}`)
      }
    }
    const wrongFixes = files.filter((f) => f.startsWith('wrong-') && f.endsWith('.cpp'))
    const hasNote = files.includes('wrong-fix-note.md')
    if (wrongFixes.length === 0 && !hasNote) {
      fail(
        'curriculum-practice',
        `practice/${dir} needs meaningful wrong-*.cpp fixes or a wrong-fix-note.md explaining why none exists`,
      )
    }
  }
  for (const dir of dirs) {
    if (!inputs.registered.includes(dir)) {
      fail('curriculum-practice', `practice/${dir} is not registered in ${config.registryFile}`)
    }
  }
  for (const dir of inputs.registered) {
    if (!dirs.includes(dir)) {
      fail('curriculum-practice', `${config.registryFile} registers "${dir}" which has no practice/${config.practiceDir} directory`)
    }
  }

  return issues
}
