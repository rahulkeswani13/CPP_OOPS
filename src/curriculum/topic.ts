// Shared five-page topic curriculum: typed learning-unit representation + policy.
//
// A learning unit pairs one prose section (concept + example) with its
// stable-ID quiz (graded interaction). Practice units pair one exercise
// directory with its completion confirmation. Counts follow authored content;
// structural integrity is enforced independently of curriculum size.

import type { Lesson as ViewLesson } from '../components/types'
/** Minimal exercise shape: every topic registry (primer, RAII, …) satisfies
 *  this structurally, so one builder serves all topics. */
export interface TopicExercise {
  directory: string
  title: string
}

export const TOPIC_PAGES = ['l1', 'l2', 'l3', 'l4', 'practice'] as const

export type TopicPage = (typeof TOPIC_PAGES)[number]

export type LearningPage = Exclude<TopicPage, 'practice'>

export function isTopicPage(value: string): value is TopicPage {
  return (TOPIC_PAGES as readonly string[]).includes(value)
}

const LEVEL_TO_PAGE: Record<string, LearningPage> = {
  L1: 'l1',
  L2: 'l2',
  L3: 'l3',
  L4: 'l4',
}

export function pageForLevel(level: string): LearningPage | null {
  return LEVEL_TO_PAGE[level] ?? null
}

export interface LearningUnit {
  page: LearningPage
  /** Zero-based position within the authored page. */
  index: number
  /** Stable quiz @id from the lesson source. */
  id: string
  /** Prose section title (the concept). */
  title: string
}

export interface PracticeUnit {
  page: 'practice'
  /** Zero-based position within the practice page. */
  index: number
  /** Exercise directory, e.g. `trace-calls`. */
  id: string
  title: string
}

export type CurriculumUnit = LearningUnit | PracticeUnit

/** Stable URL fragment for a unit: `#l2-nickname-ref`, `#practice-trace-calls`. */
export function unitFragment(page: TopicPage, id: string): string {
  return `${page}-${id}`
}

/** Parse a location hash back into a page + unit id. Returns null for
 *  foreign hashes so the router can ignore them. */
export function parseUnitFragment(hash: string): { page: TopicPage; id: string } | null {
  const text = hash.startsWith('#') ? hash.slice(1) : hash
  for (const page of TOPIC_PAGES) {
    if (text.startsWith(`${page}-`) && text.length > page.length + 1) {
      return { page, id: text.slice(page.length + 1) }
    }
  }
  return null
}

export interface CurriculumBuild {
  learning: LearningUnit[]
  issues: string[]
}

/** Pair each level's prose sections with its quizzes, in file order.
 *  Unit *i* of a level = section *i* + quiz *i*. Anything else is a
 *  policy violation reported as an issue (the validator fails on these). */
export function buildLearningUnits(lesson: ViewLesson): CurriculumBuild {
  const learning: LearningUnit[] = []
  const issues: string[] = []
  const seen = new Set<string>()
  for (const section of lesson.sections) {
    const page = pageForLevel(section.level)
    if (page === null) {
      issues.push(`unknown level "${section.level}": expected L1..L4`)
      continue
    }
    const proseCount = section.blocks !== undefined
      ? section.blocks.filter((b) => b.kind === 'prose').length
      : 0
    // Non-interleaved fallback: whole-level body counts as prose when the
    // lesson has no per-unit blocks (each topic itself is always interleaved).
    const unitCount = section.blocks !== undefined ? Math.max(proseCount, section.quizzes.length) : section.quizzes.length
    if (section.quizzes.length === 0) {
      issues.push(
        `page ${page} needs at least one learning unit`,
      )
    }
    if (section.blocks !== undefined && proseCount !== section.quizzes.length) {
      issues.push(
        `page ${page} pairs ${proseCount} prose sections with ${section.quizzes.length} quizzes, expected 1:1 pairing`,
      )
    }
    const titles: string[] = section.blocks !== undefined
      ? section.blocks.filter((b) => b.kind === 'prose').map((b) => (b.kind === 'prose' ? b.heading : ''))
      : section.quizzes.map((_, i) => `Unit ${i + 1}`)
    for (let i = 0; i < unitCount; i++) {
      const quiz = section.quizzes[i]
      if (quiz === undefined) break
      const id = quiz.id
      if (id === undefined || id === '') {
        issues.push(`page ${page} unit ${i + 1} is missing a stable @id`)
        continue
      }
      if (seen.has(id)) {
        issues.push(`duplicate unit id "${id}"`)
        continue
      }
      seen.add(id)
      learning.push({ page, index: i, id, title: titles[i] ?? `Unit ${i + 1}` })
    }
  }
  for (const page of ['l1', 'l2', 'l3', 'l4'] as const) {
    if (!learning.some((unit) => unit.page === page)) issues.push(`page ${page} has no learning units`)
  }
  return { learning, issues }
}

export interface PracticeBuild {
  units: PracticeUnit[]
  issues: string[]
}

/** One tracked unit per practice exercise, in registry order. */
export function buildPracticeUnits(exercises: readonly TopicExercise[]): PracticeBuild {
  const units: PracticeUnit[] = []
  const issues: string[] = []
  if (exercises.length === 0) {
    issues.push(
      'practice needs at least one exercise',
    )
  }
  const seen = new Set<string>()
  exercises.forEach((exercise, i) => {
    if (seen.has(exercise.directory)) {
      issues.push(`duplicate practice id "${exercise.directory}"`)
      return
    }
    seen.add(exercise.directory)
    units.push({ page: 'practice', index: i, id: exercise.directory, title: exercise.title })
  })
  return { units, issues }
}

/** All authored curriculum units in page order. */
export function allUnitKeys(
  learning: readonly LearningUnit[],
  practice: readonly PracticeUnit[],
): Array<{ page: TopicPage; id: string }> {
  const keys: Array<{ page: TopicPage; id: string }> = []
  for (const page of TOPIC_PAGES) {
    if (page === 'practice') {
      for (const unit of practice) keys.push({ page, id: unit.id })
    } else {
      for (const unit of learning.filter((u) => u.page === page)) {
        keys.push({ page, id: unit.id })
      }
    }
  }
  return keys
}
