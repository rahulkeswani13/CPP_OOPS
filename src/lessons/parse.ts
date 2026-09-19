import { z } from 'zod'
import type {
  Lesson,
  LessonFrontmatter,
  LessonLevel,
  ProseSection,
  Quiz,
  QuizFormat,
  QuizOption,
  SourceLink,
  ValidationIssue,
} from './types.ts'
import {
  MAX_CODE_LINES,
  MAX_EXPLANATION_CHARS,
  MAX_PROMPT_CHARS,
  MIN_MATCHING_PAIRS,
  MIN_ORDERING_STEPS,
  MIN_CODEORDER_STEPS,
  MIN_SOURCES,
  QUIZ_FORMATS,
  FILLBLANK_MARKER,
} from './types.ts'

/** Zod schema for lesson frontmatter: id / title / order / objectives[]. */
export const frontmatterSchema = z.object({
  id: z.string().min(1, 'id must be a non-empty string'),
  title: z.string().min(1, 'title must be a non-empty string'),
  order: z.number().int().nonnegative(),
  revision: z.string().regex(/^[a-z0-9-]+$/).optional(),
  layout: z.literal('interleaved').optional(),
  quiz_policy: z.literal('objective-coverage').optional(),
  caps: z.literal('extended').optional(),
  objectives: z
    .array(z.string().min(1, 'objectives entries must be non-empty'))
    .min(1, 'objectives must list at least one objective'),
})

export function isQuizFormat(value: string): value is QuizFormat {
  return (QUIZ_FORMATS as readonly string[]).includes(value)
}

export class LessonParseError extends Error {
  issues: ValidationIssue[]

  constructor(issues: ValidationIssue[]) {
    super(
      `invalid lesson: ${issues.map((i) => i.message).join('; ') || 'unknown error'}`,
    )
    this.name = 'LessonParseError'
    this.issues = issues
  }
}

const LEVEL_RE = /^##\s+L([1-4])\s*$/
const LEVEL_LIKE_RE = /^##\s+L(\d+)\s*$/
const SECTION_RE = /^###\s+section:\s*(.+?)\s*$/
const QUIZ_RE = /^###\s+quiz:\s*([^:\s]+)\s*:\s*(.*)$/
const QUIZ_LIKE_RE = /^###\s+quiz/
const OPTION_RE = /^-\s+\[([ xX])\]\s+(.*)$/
const PAIR_RE = /^-\s*(.+?)\s*=>\s*(.+)$/
const ORDERED_RE = /^(\d+)[.)]\s+(.*)$/
const EXPLANATION_RE = /^>\s?(.*)$/
const FENCE_RE = /^```(\S*)\s*$/
const SOURCES_MARKER_RE = /\*\*Sources:\*\*/
const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g

function unquote(value: string): string {
  const t = value.trim()
  if (t.length >= 2) {
    const first = t[0]
    const last = t[t.length - 1]
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return t.slice(1, -1)
    }
  }
  return t
}

/** Minimal YAML-subset reader for the frontmatter block. */
function parseFrontmatterRaw(rawLines: string[]): Record<string, unknown> {
  const data: Record<string, unknown> = {}
  let listKey: string | null = null
  for (const line of rawLines) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue
    const item = line.match(/^\s*-\s+(.*)$/)
    if (item !== null && item[1] !== undefined && listKey !== null) {
      const slot: unknown = data[listKey]
      if (Array.isArray(slot)) slot.push(unquote(item[1]))
      continue
    }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (kv !== null && kv[1] !== undefined && kv[2] !== undefined) {
      const key = kv[1]
      const value = kv[2].trim()
      listKey = key
      if (value === '') {
        data[key] = []
      } else if (value.startsWith('[')) {
        data[key] = value
          .replace(/^\[/, '')
          .replace(/\]$/, '')
          .split(',')
          .map((s) => unquote(s))
          .filter((s) => s !== '')
      } else if (key === 'order') {
        const num = Number(unquote(value))
        data[key] = Number.isNaN(num) ? unquote(value) : num
      } else {
        data[key] = unquote(value)
      }
    }
  }
  return data
}

function charLen(s: string): number {
  return [...s].length
}

/** True when a C++ fence contains only whitespace and comments. */
function isCommentOnlyCppFence(lines: string[]): boolean {
  let inBlockComment = false
  for (const line of lines) {
    let cursor = 0
    while (cursor < line.length) {
      if (inBlockComment) {
        const end = line.indexOf('*/', cursor)
        if (end === -1) {
          cursor = line.length
          continue
        }
        inBlockComment = false
        cursor = end + 2
        continue
      }

      while (cursor < line.length && /\s/.test(line[cursor] ?? '')) cursor += 1
      if (cursor >= line.length) break
      if (line.startsWith('//', cursor)) break
      if (line.startsWith('/*', cursor)) {
        inBlockComment = true
        cursor += 2
        continue
      }
      return false
    }
  }
  return true
}

/** Reject section-level C++ fences that only look like code. */
function validateSectionFences(
  lines: { text: string; line: number }[],
  fail: (rule: string, message: string, line: number | null, severity?: 'error' | 'warning') => void,
): void {
  let active: { language: string; lines: string[]; openingLine: number } | null = null
  for (const entry of lines) {
    const open = entry.text.match(/^```(\S+)\s*$/)
    if (active === null) {
      if (open !== null && open[1] !== undefined) {
        active = { language: open[1], lines: [], openingLine: entry.line }
      }
      continue
    }
    if (/^```\s*$/.test(entry.text)) {
      if (active.language === 'cpp' && isCommentOnlyCppFence(active.lines)) {
        fail(
          'code-fence',
          'section ```cpp fence must contain executable C++ or be relabeled as ```text',
          active.openingLine,
        )
      }
      active = null
      continue
    }
    active.lines.push(entry.text)
  }
  if (active !== null) {
    fail('code-fence', `section has an unclosed \`\`\`${active.language} code fence`, active.openingLine)
  }
}

/** Copy caps for a quiz: L1–L2 always use the contract caps; a lesson with
 *  `caps: extended` doubles them for L3–L4 quizzes. */
function quizCaps(
  frontmatter: LessonFrontmatter,
  level: LessonLevel | null,
): { prompt: number; explanation: number } {
  const extended = frontmatter.caps === 'extended' && (level?.level ?? 1) >= 3
  return {
    prompt: extended ? MAX_PROMPT_CHARS * 2 : MAX_PROMPT_CHARS,
    explanation: extended ? MAX_EXPLANATION_CHARS * 2 : MAX_EXPLANATION_CHARS,
  }
}

interface SectionBuilder {
  title: string
  headerLine: number
  bodyLines: { text: string; line: number }[]
  sources: SourceLink[]
  sourcesLines: number
}

interface QuizBuilder {
  id?: string
  formatRaw: string
  prompt: string
  headerLine: number
  options: { option: QuizOption; line: number }[]
  pairs: { term: string; definition: string }[]
  steps: { text: string; line: number }[]
  fences: { language: string; lines: string[]; closed: boolean }[]
  inFence: { language: string; lines: string[] } | null
  explanationLines: string[]
}

export function buildLesson(src: string): { lesson: Lesson | null; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = []
  const fail = (rule: string, message: string, line: number | null = null, severity: 'error' | 'warning' = 'error'): void => {
    issues.push({ rule, message, line, severity })
  }

  const lines = src.split(/\r?\n/)
  // Allow leading blank lines and HTML comments before the frontmatter.
  let fmStart = 0
  let inComment = false
  for (; fmStart < lines.length; fmStart++) {
    const text = (lines[fmStart] ?? '').trim()
    if (inComment) {
      if (text.includes('-->')) inComment = false
      continue
    }
    if (text === '') continue
    if (text.startsWith('<!--')) {
      if (!text.includes('-->')) inComment = true
      continue
    }
    break
  }
  if (lines[fmStart]?.trim() !== '---') {
    fail('frontmatter', 'missing frontmatter block: file must start with ---', fmStart + 1)
    return { lesson: null, issues }
  }
  let fence = -1
  for (let i = fmStart + 1; i < lines.length; i++) {
    if (lines[i]?.trim() === '---') {
      fence = i
      break
    }
  }
  if (fence === -1) {
    fail('frontmatter', 'missing closing --- for frontmatter block', fmStart + 1)
    return { lesson: null, issues }
  }

  const raw = parseFrontmatterRaw(lines.slice(fmStart + 1, fence))
  const parsed = frontmatterSchema.safeParse(raw)
  if (!parsed.success) {
    for (const problem of parsed.error.issues) {
      fail('frontmatter', `frontmatter.${problem.path.join('.') || '(root)'}: ${problem.message}`, fmStart + 1)
    }
    return { lesson: null, issues }
  }
  const frontmatter: LessonFrontmatter = parsed.data

  const levels: LessonLevel[] = []
  const quizIds = new Set<string>()
  let level: LessonLevel | null = null
  let section: SectionBuilder | null = null
  let quiz: QuizBuilder | null = null

  const flushSection = (): void => {
    if (section === null) return
    validateSectionFences(section.bodyLines, fail)
    const body = section.bodyLines.map((entry) => entry.text).join('\n').trim()
    if (body === '') {
      fail('section-body', `section "${section.title}" has no prose body`, section.headerLine)
    }
    if (section.sourcesLines === 0) {
      fail(
        'sources',
        `section "${section.title}" is missing **Sources:** with at least ${MIN_SOURCES} links`,
        section.headerLine,
      )
    } else if (section.sources.length < MIN_SOURCES) {
      fail(
        'sources',
        `section "${section.title}" needs at least ${MIN_SOURCES} source links, found ${section.sources.length}`,
        section.headerLine,
      )
    }
    const done: ProseSection = { title: section.title, body, sources: section.sources }
    if (level === null) {
      fail('structure', `section "${section.title}" appears before any ## L1..L4 header`, section.headerLine)
    } else {
      level.sections.push(done)
      level.blocks.push({ kind: 'prose', section: done })
    }
    section = null
  }

  const flushQuiz = (): void => {
    if (quiz === null) return
    const headerLine = quiz.headerLine
    const caps = quizCaps(frontmatter, level)
    if (quiz.inFence !== null) {
      fail('code-fence', 'quiz has an unclosed ``` code fence', headerLine)
      quiz.fences.push({ language: quiz.inFence.language, lines: quiz.inFence.lines, closed: false })
      quiz.inFence = null
    }
    if (!isQuizFormat(quiz.formatRaw)) {
      fail(
        'quiz-format',
        `unknown quiz format "${quiz.formatRaw}": expected one of ${QUIZ_FORMATS.join('|')}`,
        headerLine,
      )
      quiz = null
      return
    }
    const format: QuizFormat = quiz.formatRaw
    if (quiz.prompt.trim() === '') {
      fail('quiz-prompt', 'quiz prompt must not be empty', headerLine)
    } else if (charLen(quiz.prompt.trim()) > caps.prompt) {
      fail(
        'quiz-prompt',
        `quiz prompt is ${charLen(quiz.prompt.trim())} chars, max is ${caps.prompt}`,
        headerLine,
      )
    }
    for (const f of quiz.fences) {
      if (f.language !== 'cpp') {
        fail('code-fence', `quiz code fence must be \`\`\`cpp, found \`\`\`${f.language || '(none)'}`, headerLine)
      }
      if (f.language === 'cpp' && isCommentOnlyCppFence(f.lines)) {
        fail('code-fence', 'quiz ```cpp fence must contain executable C++', headerLine)
      }
      if (f.lines.length > MAX_CODE_LINES) {
        fail(
          'code-fence',
          `quiz code block is ${f.lines.length} lines, max is ${MAX_CODE_LINES}`,
          headerLine,
        )
      }
    }

    if (frontmatter.revision !== undefined && quiz.id === undefined) {
      fail('quiz-id', 'revised lessons require an @id: stable-id line on each quiz', headerLine)
    }
    if (quiz.id !== undefined) {
      if (quizIds.has(quiz.id)) fail('quiz-id', `duplicate quiz id "${quiz.id}"`, headerLine)
      quizIds.add(quiz.id)
    }
    const sharedExplanation = quiz.explanationLines.join(' ').trim()
    if (format === 'matching' || format === 'ordering' || format === 'codeorder') {
      if (frontmatter.revision !== undefined && sharedExplanation === '') {
        fail('quiz-explanation', `quiz:${format} requires an explanation in revised lessons`, headerLine)
      }
      if (charLen(sharedExplanation) > caps.explanation) {
        fail('quiz-explanation', `quiz explanation exceeds ${caps.explanation} chars`, headerLine)
      }
    }
    let built: Quiz | null = null
    if (format === 'mcq' || format === 'predict' || format === 'bugspot' || format === 'scenario') {
      if (quiz.options.length < 2) {
        fail('quiz-options', `quiz:${format} needs at least 2 options, found ${quiz.options.length}`, headerLine)
      }
      const correct = quiz.options.filter((o) => o.option.correct).length
      if (format === 'mcq' || format === 'predict' || format === 'bugspot') {
        if (quiz.options.length >= 2 && correct !== 1) {
          fail(
            'quiz-options',
            `quiz:${format} needs exactly one correct [x] option, found ${correct}`,
            headerLine,
          )
        }
      } else if (correct < 1) {
        fail('quiz-options', `quiz:scenario needs at least one correct [x] option`, headerLine)
      }
      if (format === 'predict' || format === 'bugspot') {
        const closed = quiz.fences.filter((f) => f.closed)
        if (closed.length !== 1) {
          fail(
            'code-fence',
            `quiz:${format} needs exactly one \`\`\`cpp block before the options, found ${closed.length}`,
            headerLine,
          )
        }
      } else if (quiz.fences.length > 1) {
        fail('code-fence', `quiz:${format} has ${quiz.fences.length} code blocks, max is 1`, headerLine)
      }
      const explanation = quiz.explanationLines.join(' ').trim()
      if (explanation === '') {
        fail('quiz-explanation', `quiz:${format} is missing a > explanation line`, headerLine)
      } else if (charLen(explanation) > caps.explanation) {
        fail(
          'quiz-explanation',
          `quiz explanation is ${charLen(explanation)} chars, max is ${caps.explanation}`,
          headerLine,
        )
      }
      const code = quiz.fences.length > 0 ? quiz.fences[0]?.lines.join('\n').trim() + '\n' : null
      built = {
        format,
        prompt: quiz.prompt.trim(),
        line: headerLine,
        options: quiz.options.map((o) => o.option),
        explanation,
        code: code === '\n' ? null : code,
      }
    } else if (format === 'fillblank') {
      const correct = quiz.options.filter((o) => o.option.correct)
      if (correct.length !== 1) {
        fail(
          'quiz-fillblank',
          `quiz:fillblank needs exactly one correct [x] answer, found ${correct.length}`,
          headerLine,
        )
      }
      if (!quiz.prompt.includes(FILLBLANK_MARKER)) {
        fail(
          'quiz-fillblank',
          `quiz:fillblank prompt must contain the "${FILLBLANK_MARKER}" blank marker`,
          headerLine,
        )
      }
      if (quiz.fences.length > 1) {
        fail('code-fence', `quiz:fillblank has ${quiz.fences.length} code blocks, max is 1`, headerLine)
      }
      const explanation = quiz.explanationLines.join(' ').trim()
      if (explanation === '') {
        fail('quiz-explanation', `quiz:fillblank is missing a > explanation line`, headerLine)
      } else if (charLen(explanation) > caps.explanation) {
        fail(
          'quiz-explanation',
          `quiz explanation is ${charLen(explanation)} chars, max is ${caps.explanation}`,
          headerLine,
        )
      }
      const code = quiz.fences.length > 0 ? quiz.fences[0]?.lines.join('\n').trim() + '\n' : null
      built = {
        format,
        prompt: quiz.prompt.trim(),
        line: headerLine,
        answer: correct[0]?.option.text ?? '',
        distractors: quiz.options.filter((o) => !o.option.correct).map((o) => o.option.text),
        explanation,
        code: code === '\n' ? null : code,
      }
    } else if (format === 'matching') {
      if (quiz.options.length > 0) {
        fail('quiz-matching', 'quiz:matching must use "- term => definition" pairs, not [ ] options', headerLine)
      }
      if (quiz.fences.length > 0) {
        fail('quiz-matching', 'quiz:matching must not contain a code block', headerLine)
      }
      if (quiz.pairs.length < MIN_MATCHING_PAIRS) {
        fail(
          'quiz-matching',
          `quiz:matching needs at least ${MIN_MATCHING_PAIRS} "- term => definition" pairs, found ${quiz.pairs.length}`,
          headerLine,
        )
      }
      built = { format, prompt: quiz.prompt.trim(), line: headerLine, explanation: sharedExplanation, pairs: quiz.pairs }
    } else {
      // ordering + codeorder share the numbered-steps-in-true-order shape.
      const isCode = format === 'codeorder'
      const rule = isCode ? 'quiz-codeorder' : 'quiz-ordering'
      const minSteps = isCode ? MIN_CODEORDER_STEPS : MIN_ORDERING_STEPS
      if (quiz.options.length > 0) {
        fail(rule, `quiz:${format} must use numbered steps, not [ ] options`, headerLine)
      }
      if (quiz.fences.length > 0) {
        fail(rule, `quiz:${format} must not contain a code block`, headerLine)
      }
      if (quiz.steps.length < minSteps) {
        fail(
          rule,
          `quiz:${format} needs at least ${minSteps} numbered steps, found ${quiz.steps.length}`,
          headerLine,
        )
      }
      for (const step of quiz.steps) {
        if (step.text.trim() === '') {
          fail(rule, `quiz:${format} has an empty numbered step`, step.line)
        }
      }
      const steps = quiz.steps.map((s) => s.text)
      built = isCode
        ? { format, prompt: quiz.prompt.trim(), line: headerLine, explanation: sharedExplanation, steps }
        : { format, prompt: quiz.prompt.trim(), line: headerLine, explanation: sharedExplanation, steps }
    }

    if (built !== null) {
      if (quiz.id !== undefined) built.id = quiz.id
      if (level === null) {
        fail('structure', 'quiz appears before any ## L1..L4 header', headerLine)
      } else {
        level.quizzes.push(built)
        level.blocks.push({ kind: 'quiz', quiz: built })
      }
    }
    quiz = null
  }

  const flushLevel = (): void => {
    if (level === null) return
    if (level.sections.length === 0) {
      fail('structure', `## L${level.level} has no ### section: blocks`, null)
    }
    level = null
  }

  for (let i = fence + 1; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const lineNo = i + 1
    const levelMatch = line.match(LEVEL_RE)
    if (levelMatch !== null && levelMatch[1] !== undefined) {
      flushQuiz()
      flushSection()
      flushLevel()
      const n = Number(levelMatch[1]) as 1 | 2 | 3 | 4
      const prev = levels.length > 0 ? levels[levels.length - 1]?.level : undefined
      if (prev !== undefined) {
        if (n === prev) fail('structure', `duplicate ## L${n} header`, lineNo)
        if (n < prev) fail('structure', `## L${n} appears after ## L${prev}: levels must ascend`, lineNo)
        if (n > prev + 1) fail('structure', `missing ## L${prev + 1} header between ## L${prev} and ## L${n}`, lineNo)
      } else if (n !== 1) {
        fail('structure', `first level header is ## L${n}: lessons must start at ## L1`, lineNo)
      }
      level = { level: n, sections: [], quizzes: [], blocks: [] }
      levels.push(level)
      continue
    }
    if (LEVEL_LIKE_RE.test(line)) {
      fail('structure', `invalid level header "${line.trim()}": expected ## L1..L4`, lineNo)
      continue
    }
    const sectionMatch = line.match(SECTION_RE)
    if (sectionMatch !== null && sectionMatch[1] !== undefined) {
      flushQuiz()
      flushSection()
      section = { title: sectionMatch[1].trim(), headerLine: lineNo, bodyLines: [], sources: [], sourcesLines: 0 }
      continue
    }
    const quizMatch = line.match(QUIZ_RE)
    if (quizMatch !== null && quizMatch[1] !== undefined && quizMatch[2] !== undefined) {
      flushQuiz()
      flushSection()
      quiz = {
        formatRaw: quizMatch[1].trim(),
        prompt: quizMatch[2],
        headerLine: lineNo,
        options: [],
        pairs: [],
        steps: [],
        fences: [],
        inFence: null,
        explanationLines: [],
      }
      continue
    }
    if (QUIZ_LIKE_RE.test(line)) {
      fail('quiz-format', `bad quiz header "${line.trim()}": expected ### quiz:<format>: <prompt>`, lineNo)
      continue
    }

    if (quiz !== null) {
      const fenceMatch = line.match(FENCE_RE)
      if (fenceMatch !== null && fenceMatch[1] !== undefined) {
        if (quiz.inFence === null) {
          quiz.inFence = { language: fenceMatch[1], lines: [] }
        } else {
          quiz.fences.push({ language: quiz.inFence.language, lines: quiz.inFence.lines, closed: true })
          quiz.inFence = null
        }
        continue
      }
      if (quiz.inFence !== null) {
        quiz.inFence.lines.push(line)
        continue
      }
      if (line.trim() === '') continue
      if (line.startsWith('@id:')) {
        const id = line.slice(4).trim()
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || quiz.id !== undefined) {
          fail('quiz-id', 'quiz needs one @id: containing lowercase words separated by hyphens', lineNo)
        } else quiz.id = id
        continue
      }
      const opt = line.match(OPTION_RE)
      if (opt !== null && opt[1] !== undefined && opt[2] !== undefined) {
        if (opt[2].trim() === '') {
          fail('quiz-options', 'quiz option text must not be empty', lineNo)
        }
        quiz.options.push({ option: { text: opt[2].trim(), correct: opt[1].toLowerCase() === 'x' }, line: lineNo })
        continue
      }
      const expl = line.match(EXPLANATION_RE)
      if (expl !== null && expl[1] !== undefined) {
        quiz.explanationLines.push(expl[1])
        continue
      }
      if (quiz.formatRaw === 'matching') {
        const pair = line.match(PAIR_RE)
        if (pair !== null && pair[1] !== undefined && pair[2] !== undefined) {
          if (pair[1].trim() === '' || pair[2].trim() === '') {
            fail('quiz-matching', 'matching pair needs both a term and a definition', lineNo)
          }
          quiz.pairs.push({ term: pair[1].trim(), definition: pair[2].trim() })
          continue
        }
      }
      if (quiz.formatRaw === 'ordering' || quiz.formatRaw === 'codeorder') {
        const step = line.match(ORDERED_RE)
        if (step !== null && step[1] !== undefined && step[2] !== undefined) {
          const want = quiz.steps.length + 1
          const got = Number(step[1])
          if (got !== want) {
            fail(`quiz-${quiz.formatRaw}`, `ordering step ${got} out of sequence: expected step ${want}`, lineNo)
          }
          quiz.steps.push({ text: step[2].trim(), line: lineNo })
          continue
        }
      }
      fail('quiz-body', `unexpected line in quiz block: "${line.trim()}"`, lineNo)
      continue
    }

    if (section !== null) {
      if (SOURCES_MARKER_RE.test(line)) {
        section.sourcesLines += 1
        for (const m of line.matchAll(LINK_RE)) {
          section.sources.push({ label: m[1] ?? '', url: m[2] ?? '' })
        }
        continue
      }
      section.bodyLines.push({ text: line, line: lineNo })
      continue
    }

    if (line.trim() !== '') {
      fail('structure', `prose outside any ## L level or ### section: "${line.trim().slice(0, 60)}"`, lineNo)
    }
  }

  flushQuiz()
  flushSection()
  flushLevel()

  if (levels.length === 0) {
    fail('structure', 'lesson has no ## L1..L4 level headers', null)
    return { lesson: null, issues }
  }
  return { lesson: { frontmatter, levels }, issues }
}

/** True when the issue list contains no errors (warnings are fine). */
export function hasErrors(issues: ValidationIssue[]): boolean {
  return issues.some((i) => i.severity !== 'warning')
}

/**
 * Parse lesson markdown into the Lesson AST.
 * @throws {LessonParseError} carrying every contract violation found.
 * Density warnings never throw: the lesson still parses.
 */
export function parseLesson(src: string): Lesson {
  const { lesson, issues } = buildLesson(src)
  const errors = issues.filter((i) => i.severity !== 'warning')
  if (lesson === null || errors.length > 0) {
    throw new LessonParseError(errors)
  }
  return lesson
}

/** Validate lesson markdown. Returns [] when the lesson satisfies the contract. Never throws.
 * Density findings are included with `severity: 'warning'`; they never fail. */
export function validateLesson(src: string): ValidationIssue[] {
  try {
    return buildLesson(src).issues
  } catch (err) {
    if (err instanceof LessonParseError) return err.issues
    return [{ rule: 'internal', message: err instanceof Error ? err.message : String(err), line: null, severity: 'error' }]
  }
}
