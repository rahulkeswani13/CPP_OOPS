import { describe, expect, it } from 'vitest'
import { parseLesson, validateLesson } from '../src/lessons/parse'

const VALID = `---
id: encapsulation
title: Encapsulation
order: 2
objectives:
  - Explain what encapsulation is
  - Use access modifiers to hide internals
---

## L1

### section: What encapsulation is

Encapsulation bundles data with the methods that operate on it.

**Sources:** [learncpp](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference](https://en.cppreference.com/w/cpp/language/classes)

### quiz:mcq: Which statement best describes encapsulation?

- [x] Bundling data with the methods that operate on it
- [ ] Making every member public
- [ ] Deleting all constructors

> Encapsulation bundles state with behavior and hides internals.
`

const MISSING_SOURCES = VALID.replace(/\*\*Sources:\*\*.*\n/, '')

const LONG_PROMPT = VALID.replace(
  '### quiz:mcq: Which statement best describes encapsulation?',
  `### quiz:mcq: ${'p'.repeat(281)}`,
)

const LONG_EXPLANATION = VALID.replace(
  '> Encapsulation bundles state with behavior and hides internals.',
  `> ${'e'.repeat(201)}`,
)

const TWO_CORRECT = VALID.replace(
  '- [ ] Making every member public',
  '- [x] Making every member public',
)

const BAD_FORMAT = VALID.replace('### quiz:mcq:', '### quiz:essay:')

describe('validateLesson', () => {
  it('accepts a valid lesson (no errors; density is a warning)', () => {
    expect(validateLesson(VALID).filter((e) => e.severity !== 'warning')).toEqual([])
  })

  it('rejects a section missing sources', () => {
    const errors = validateLesson(MISSING_SOURCES).map((e) => e.message)
    expect(errors.some((m) => /sources/i.test(m))).toBe(true)
  })

  it('rejects a quiz prompt over 280 chars', () => {
    const errors = validateLesson(LONG_PROMPT).map((e) => e.message)
    expect(errors.some((m) => /280/.test(m))).toBe(true)
  })

  it('rejects an explanation over 200 chars', () => {
    const errors = validateLesson(LONG_EXPLANATION).map((e) => e.message)
    expect(errors.some((m) => /200/.test(m))).toBe(true)
  })

  it('rejects an mcq with two correct options', () => {
    const errors = validateLesson(TWO_CORRECT).map((e) => e.message)
    expect(errors.some((m) => /exactly one/i.test(m))).toBe(true)
  })

  it('rejects an unknown quiz format', () => {
    const errors = validateLesson(BAD_FORMAT).map((e) => e.message)
    expect(errors.some((m) => /format/i.test(m))).toBe(true)
  })
})

describe('parseLesson', () => {
  it('parses levels, sections, and quizzes into the Lesson AST', () => {
    const lesson = parseLesson(VALID)
    expect(lesson.frontmatter.id).toBe('encapsulation')
    expect(lesson.levels).toHaveLength(1)
    expect(lesson.levels[0]?.sections).toHaveLength(1)
    expect(lesson.levels[0]?.quizzes).toHaveLength(1)
    expect(lesson.levels[0]?.quizzes[0]?.format).toBe('mcq')
  })

  it('tolerates leading blank lines and HTML comments before frontmatter', () => {
    const issues = validateLesson(`<!-- template note -->\n\n${VALID}`)
    expect(issues.filter((e) => e.severity !== 'warning')).toEqual([])
  })
})

const FILLBLANK_HEAD = `---
id: fillblank-demo
title: Fillblank Demo
order: 9
objectives:
  - Learn the fillblank shape
---

## L1

### section: Demo section

Some prose body here.

**Sources:** [a](https://example.com/a) · [b](https://example.com/b)

`

const FILLBLANK_VALID = `${FILLBLANK_HEAD}### quiz:fillblank: The keyword ____ hides data inside a class.

- [x] private
- [ ] banana
- [ ] quickly

> Private hides members so only the class itself can touch them.
`

const FILLBLANK_NO_MARKER = FILLBLANK_VALID.replace(
  'The keyword ____ hides data inside a class.',
  'Which keyword hides data inside a class?',
)

const FILLBLANK_NO_CORRECT = FILLBLANK_VALID.replace('- [x] private', '- [ ] private')

const FILLBLANK_TWO_CORRECT = FILLBLANK_VALID.replace('- [ ] banana', '- [x] banana')

const FILLBLANK_LONG_EXPLANATION = FILLBLANK_VALID.replace(
  '> Private hides members so only the class itself can touch them.',
  `> ${'e'.repeat(201)}`,
)

const CODEORDER_HEAD = FILLBLANK_HEAD

const CODEORDER_VALID = `${CODEORDER_HEAD}### quiz:codeorder: Put these lines in working order

1. int x{1};
2. x += 2;
3. return x;
`

const CODEORDER_TOO_FEW = `${CODEORDER_HEAD}### quiz:codeorder: Put these lines in working order

1. int x{1};
2. x += 2;
`

const CODEORDER_OUT_OF_SEQUENCE = `${CODEORDER_HEAD}### quiz:codeorder: Put these lines in working order

1. int x{1};
3. x += 2;
2. return x;
`

const CODEORDER_WITH_OPTIONS = `${CODEORDER_HEAD}### quiz:codeorder: Put these lines in working order

1. int x{1};
2. x += 2;
3. return x;
- [x] int x{1};
`

function mcqBlock(i: number): string {
  return `### quiz:mcq: Sample question number ${i}?\n\n- [x] The right answer ${i}\n- [ ] A wrong answer ${i}\n\n> Explanation ${i}.\n`
}

function denseLesson(id: string, quizCount: number): string {
  const quizzes = Array.from({ length: quizCount }, (_, k) => mcqBlock(k + 1)).join('\n')
  return `${FILLBLANK_HEAD.replace('id: fillblank-demo', `id: ${id}`).replace('title: Fillblank Demo', `title: Demo ${id}`)}${quizzes}`
}

describe('fillblank quizzes', () => {
  it('accepts a valid fillblank block', () => {
    const errors = validateLesson(FILLBLANK_VALID).filter((e) => e.severity !== 'warning')
    expect(errors).toEqual([])
    const lesson = parseLesson(FILLBLANK_VALID)
    const quiz = lesson.levels[0]?.quizzes[0]
    expect(quiz?.format).toBe('fillblank')
    if (quiz?.format === 'fillblank') {
      expect(quiz.answer).toBe('private')
      expect(quiz.distractors).toEqual(['banana', 'quickly'])
    }
  })

  it('rejects a fillblank prompt without the ____ marker', () => {
    const errors = validateLesson(FILLBLANK_NO_MARKER)
    expect(errors.some((m) => /____/.test(m.message))).toBe(true)
  })

  it('rejects a fillblank with no correct answer', () => {
    const errors = validateLesson(FILLBLANK_NO_CORRECT)
    expect(errors.some((m) => /exactly one/i.test(m.message))).toBe(true)
  })

  it('rejects a fillblank with two correct answers', () => {
    const errors = validateLesson(FILLBLANK_TWO_CORRECT)
    expect(errors.some((m) => /exactly one/i.test(m.message))).toBe(true)
  })

  it('rejects a fillblank explanation over 200 chars', () => {
    const errors = validateLesson(FILLBLANK_LONG_EXPLANATION)
    expect(errors.some((m) => /200/.test(m.message))).toBe(true)
  })
})

describe('codeorder quizzes', () => {
  it('accepts a valid codeorder block', () => {
    const errors = validateLesson(CODEORDER_VALID).filter((e) => e.severity !== 'warning')
    expect(errors).toEqual([])
    const lesson = parseLesson(CODEORDER_VALID)
    const quiz = lesson.levels[0]?.quizzes[0]
    expect(quiz?.format).toBe('codeorder')
    if (quiz?.format === 'codeorder') {
      expect(quiz.steps).toEqual(['int x{1};', 'x += 2;', 'return x;'])
    }
  })

  it('rejects a codeorder with fewer than 3 steps', () => {
    const errors = validateLesson(CODEORDER_TOO_FEW)
    expect(errors.some((m) => /at least 3/.test(m.message))).toBe(true)
  })

  it('rejects out-of-sequence codeorder steps', () => {
    const errors = validateLesson(CODEORDER_OUT_OF_SEQUENCE)
    expect(errors.some((m) => /out of sequence/i.test(m.message))).toBe(true)
  })

  it('rejects [ ] options inside a codeorder block', () => {
    const errors = validateLesson(CODEORDER_WITH_OPTIONS)
    expect(errors.some((m) => /numbered steps/i.test(m.message))).toBe(true)
  })
})

describe('quiz density rule', () => {
  it('passes clean with exactly 10 quizzes per level', () => {
    expect(validateLesson(denseLesson('dense-demo', 10))).toEqual([])
  })

  it('warns (not errors) when a level has fewer than 10 quizzes', () => {
    const issues = validateLesson(denseLesson('sparse-demo', 2))
    const errors = issues.filter((e) => e.severity !== 'warning')
    const warnings = issues.filter((e) => e.severity === 'warning')
    expect(errors).toEqual([])
    expect(warnings).toHaveLength(1)
    expect(warnings[0]?.rule).toBe('quiz-density')
    // Warnings never block parsing.
    expect(parseLesson(denseLesson('sparse-demo', 2)).levels[0]?.quizzes).toHaveLength(2)
  })

  it('warns when a level has more than 10 quizzes', () => {
    const warnings = validateLesson(denseLesson('crowded-demo', 11)).filter(
      (e) => e.severity === 'warning',
    )
    expect(warnings.some((w) => w.rule === 'quiz-density')).toBe(true)
  })

  it('exempts the template-note lesson from density', () => {
    expect(validateLesson(denseLesson('template-note', 1))).toEqual([])
  })
})
