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

const SECTION_CPP = `---
id: section-fence-demo
title: Section Fence Demo
order: 9
objectives:
  - Check section fences
---

## L1

### section: Fence section

The prose introduces a fence.

FENCE

**Sources:** [a](https://example.com/a) · [b](https://example.com/b)

### quiz:mcq: Which fence is valid?

- [x] The one with code
- [ ] The one without code

> Code must be real when labeled cpp.
`

const commentOnlyLineFence = SECTION_CPP.replace('FENCE', '```cpp\n// explanation only\n\n// still no program\n```')
const commentOnlyBlockFence = SECTION_CPP.replace('FENCE', '```cpp\n/* explanation only\n * still no program\n */\n```')
const commentOnlyWhitespaceFence = SECTION_CPP.replace('FENCE', '```cpp\n   \n\t\n```')
const textDiagramFence = SECTION_CPP.replace('FENCE', '```text\n// explanation only\n```')
const mixedCppFence = SECTION_CPP.replace('FENCE', '```cpp\n// explanation\nint value{7};\n```')
const COMMENT_ONLY_QUIZ = SECTION_CPP.replace(
  '### quiz:mcq: Which fence is valid?',
  '### quiz:predict: Which fence is valid?\n```cpp\n// explanation only\n```',
)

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

  it('rejects a line-comment-only section cpp fence', () => {
    expect(validateLesson(commentOnlyLineFence).some((issue) => issue.rule === 'code-fence')).toBe(true)
  })

  it('rejects a block-comment-only section cpp fence', () => {
    expect(validateLesson(commentOnlyBlockFence).some((issue) => issue.rule === 'code-fence')).toBe(true)
  })

  it('rejects a whitespace-only section cpp fence', () => {
    expect(validateLesson(commentOnlyWhitespaceFence).some((issue) => issue.rule === 'code-fence')).toBe(true)
  })

  it('rejects a comment-only quiz cpp fence too', () => {
    expect(validateLesson(COMMENT_ONLY_QUIZ).some((issue) => issue.rule === 'code-fence')).toBe(true)
  })

  it('allows text diagrams and mixed comment-plus-code cpp fences', () => {
    expect(validateLesson(textDiagramFence).filter((issue) => issue.severity !== 'warning')).toEqual([])
    expect(validateLesson(mixedCppFence).filter((issue) => issue.severity !== 'warning')).toEqual([])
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

describe('objective-based quiz counts', () => {
  it.each([1, 2, 10, 11, 20])('accepts %i valid quizzes without a density quota', (count) => {
    expect(validateLesson(denseLesson('flexible-demo', count))).toEqual([])
    expect(parseLesson(denseLesson('flexible-demo', count)).levels[0]?.quizzes).toHaveLength(count)
  })
})
