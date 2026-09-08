// RAII curriculum policy, enforced as errors (not warnings).
//
// - lessons/04-raii.md must parse cleanly and yield exactly ten learning
//   units per L1–L4 page with unique stable IDs and 1:1 prose/quiz pairing.
// - practice/raii must hold exactly ten exercise directories, each with a
//   starter, a reference solution, a README, and 1–2 wrong fixes (or a
//   one-line note where no natural wrong fix exists).
// - Every exercise directory must be registered in src/practice/raii.ts so
//   the practice page actually renders it.
//
// Pure and browser-safe: filesystem reads happen in
// scripts/validate-raii-curriculum.ts, which feeds this function plain data.
// Vitest covers the policy directly.

import { adaptLesson } from '../lessons/adapt.ts'
import { buildLesson } from '../lessons/parse.ts'
import { UNITS_PER_PAGE, buildLearningUnits } from './raii.ts'

export interface CurriculumIssue {
  rule: string
  message: string
}

export interface CurriculumInputs {
  /** Raw text of lessons/04-raii.md. */
  raw: string
  /** Exercise directory names under practice/raii (excluding support). */
  exerciseDirs: string[]
  /** File names per exercise directory. */
  exerciseFiles: Record<string, string[]>
  /** Directory names registered in src/practice/raii.ts. */
  registered: string[]
}

const REQUIRED_EXERCISE_FILES = ['starter.cpp', 'solution.cpp', 'README.md'] as const

export function validateRaiiCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  const issues: CurriculumIssue[] = []
  const fail = (rule: string, message: string): void => {
    issues.push({ rule, message })
  }

  // --- Learning units -------------------------------------------------------
  const { lesson, issues: parseIssues } = buildLesson(inputs.raw)
  for (const issue of parseIssues) {
    if (issue.severity !== 'warning') {
      fail(issue.rule, `04-raii.md${issue.line === null ? '' : `:${issue.line}`} ${issue.message}`)
    }
  }
  if (lesson !== null) {
    const { learning, issues: buildIssues } = buildLearningUnits(adaptLesson(lesson))
    for (const message of buildIssues) fail('curriculum-units', message)
    const perPage = new Map<string, number>()
    for (const unit of learning) perPage.set(unit.page, (perPage.get(unit.page) ?? 0) + 1)
    for (const [page, count] of perPage) {
      if (count !== UNITS_PER_PAGE) {
        fail('curriculum-units', `page ${page} yields ${count} units, expected exactly ${UNITS_PER_PAGE}`)
      }
    }
  }

  // --- Practice exercises ---------------------------------------------------
  const dirs = [...inputs.exerciseDirs].sort()
  if (dirs.length !== UNITS_PER_PAGE) {
    fail('curriculum-practice', `practice has ${dirs.length} exercises (${dirs.join(', ') || 'none'}), expected exactly ${UNITS_PER_PAGE}`)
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
        `practice/${dir} needs 1–2 wrong-*.cpp fixes or a wrong-fix-note.md explaining why none exists`,
      )
    } else if (wrongFixes.length > 2) {
      fail('curriculum-practice', `practice/${dir} has ${wrongFixes.length} wrong fixes, max is 2`)
    }
  }
  for (const dir of dirs) {
    if (!inputs.registered.includes(dir)) {
      fail('curriculum-practice', `practice/${dir} is not registered in src/practice/raii.ts`)
    }
  }
  for (const dir of inputs.registered) {
    if (!dirs.includes(dir)) {
      fail('curriculum-practice', `src/practice/raii.ts registers "${dir}" which has no practice/raii directory`)
    }
  }

  return issues
}
