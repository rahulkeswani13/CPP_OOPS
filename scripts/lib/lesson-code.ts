// Shared lesson-code access for the snippet verifiers: parse a lesson once and
// pull the exact code a quiz displays, so a lesson edit cannot silently leave
// the verifier compiling stale hand-copied text.
import { readFileSync } from 'node:fs'
import { buildLesson } from '../../src/lessons/parse.ts'
import type { Lesson } from '../../src/lessons/types.ts'

/** Parse a lesson and fail loudly on any parser error. */
export function loadLesson(path: string): Lesson {
  const { lesson, issues } = buildLesson(readFileSync(path, 'utf8'))
  const errors = issues.filter((issue) => issue.severity !== 'warning')
  if (lesson === null || errors.length > 0) {
    const detail = errors.map((issue) => `[${issue.rule}] ${issue.message}`).join('; ')
    throw new Error(`${path}: ${errors.length} parse error(s): ${detail}`)
  }
  return lesson
}

/** The exact code a quiz displays. codeorder quizzes hold their true order in
 *  the numbered steps, so those are joined into a snippet. */
export function codeFor(lesson: Lesson, id: string): string {
  const quiz = lesson.levels.flatMap((level) => level.quizzes).find((entry) => entry.id === id)
  if (quiz === undefined) throw new Error(`Missing quiz: ${id}`)
  if ('code' in quiz && typeof quiz.code === 'string' && quiz.code !== '') return quiz.code
  if (quiz.format === 'codeorder' && 'steps' in quiz && Array.isArray(quiz.steps)) {
    return (quiz.steps as string[]).join('\n')
  }
  throw new Error(`Missing code for quiz: ${id}`)
}
