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

/** The exact C++ fence immediately preceding a quiz's prose block. */
export function proseCodeBefore(lesson: Lesson, quizId: string): string {
  const blocks = lesson.levels.flatMap((level) => level.blocks)
  const quizIndex = blocks.findIndex((block) => block.kind === 'quiz' && block.quiz.id === quizId)
  if (quizIndex === -1) throw new Error(`Missing quiz: ${quizId}`)
  const previous = blocks[quizIndex - 1]
  if (previous === undefined || previous.kind !== 'prose') {
    throw new Error(`Quiz ${quizId} is not immediately preceded by a prose section`)
  }

  const lines = previous.section.body.split(/\r?\n/)
  const fences: { language: string; lines: string[] }[] = []
  let active: { language: string; lines: string[] } | null = null
  for (const line of lines) {
    const opening = line.match(/^```(\S+)\s*$/)
    if (active === null) {
      if (opening !== null && opening[1] !== undefined) active = { language: opening[1], lines: [] }
      continue
    }
    if (/^```\s*$/.test(line)) {
      fences.push(active)
      active = null
      continue
    }
    active.lines.push(line)
  }
  if (active !== null) throw new Error(`Prose before ${quizId} has an unclosed code fence`)
  if (fences.length !== 1 || fences[0]?.language !== 'cpp') {
    const found = fences.map((fence) => fence.language || '(none)').join(', ') || 'none'
    throw new Error(`Prose before ${quizId} must contain exactly one \`\`\`cpp fence; found ${found}`)
  }
  return `${fences[0].lines.join('\n').trim()}\n`
}

export interface AnnotatedFile {
  path: string
  code: string
}

/** Split a prose C++ fence marked with deterministic `// file: name` lines. */
export function splitAnnotatedFiles(code: string): AnnotatedFile[] {
  const files: AnnotatedFile[] = []
  const seen = new Set<string>()
  let currentPath: string | null = null
  let currentLines: string[] = []
  const marker = /^\s*\/\/\s*file:\s*(\S+)\s*$/
  const finish = (): void => {
    if (currentPath === null) return
    if (seen.has(currentPath)) throw new Error(`Duplicate annotated file: ${currentPath}`)
    const body = currentLines.join('\n').trim()
    if (body === '') throw new Error(`Annotated file is empty: ${currentPath}`)
    files.push({ path: currentPath, code: `${body}\n` })
    seen.add(currentPath)
    currentLines = []
  }

  for (const line of code.split(/\r?\n/)) {
    const match = line.match(marker)
    if (match !== null && match[1] !== undefined) {
      finish()
      currentPath = match[1]
      continue
    }
    if (currentPath === null) {
      if (line.trim() !== '') throw new Error('Annotated C++ must start with a // file: marker')
      continue
    }
    currentLines.push(line)
  }
  finish()
  if (files.length === 0) throw new Error('Annotated C++ must contain at least one // file: marker')
  return files
}
