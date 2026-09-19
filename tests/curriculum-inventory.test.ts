import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  GENERATED_BEGIN,
  GENERATED_END,
  collectCurriculumInventory,
  collectRegistryTopics,
  collectVerifierDeclarations,
  renderCurriculumInventory,
  replaceGeneratedBlock,
  type CurriculumInventory,
} from '../scripts/lib/curriculum-inventory.ts'

describe('curriculum inventory helpers', () => {
  it('collects registry order and preserves authored order when sorting by order', () => {
    const topics = collectRegistryTopics(`
      const TOPICS = [
        entry('second', 2, 'Second', []),
        entry('first', 1, 'First', []),
      ] as const;
    `, 'fixture-registry.ts')
    expect(topics.map((topic) => topic.slug)).toEqual(['first', 'second'])
    expect(topics.map((topic) => topic.order)).toEqual([1, 2])
  })

  it('rejects duplicate registry orders and nonliteral verifier IDs', () => {
    expect(() => collectRegistryTopics(`
      const TOPICS = [entry('one', 1, 'One', []), entry('two', 1, 'Two', [])];
    `, 'duplicate-registry.ts')).toThrow(/duplicate ID 1/)
    expect(() => collectVerifierDeclarations(`
      const id = 'not-literal-at-the-declaration';
      const cases = [{ name: id }];
    `, 'snippet', 'nonliteral-verifier.ts')).toThrow(/must be a string literal/)
  })

  it('deduplicates fallback practice declarations while retaining first-seen order', () => {
    const ids = collectVerifierDeclarations(`
      function expectPassMarker(a: string, b: string): void {}
      function verify(): void {
        expectPassMarker('', 'first');
        expectPassMarker('', 'first');
        expectPassMarker('', 'second');
      }
    `, 'practice', 'special-practice.ts')
    expect(ids).toEqual(['first', 'second'])
  })

  it('escapes markdown cells and preserves first-seen URL order', () => {
    const fixture: CurriculumInventory = {
      topicCount: 1,
      lessonCount: 1,
      quizCount: 1,
      quizCppFenceCount: 1,
      runnableQuizCppFenceCount: 1,
      sourceLinkCount: 2,
      uniqueSourceUrlCount: 2,
      practiceExerciseCount: 1,
      sourceUrls: ['https://example.test/a', 'https://example.test/b'],
      topics: [{
        order: 1,
        slug: 'a|b',
        title: 'Title',
        lessonTitle: 'Lesson',
        lessonFile: 'lessons/a.md',
        levels: [
          { level: 1, quizCount: 1, quizIds: ['q|1'] },
          { level: 2, quizCount: 0, quizIds: [] },
          { level: 3, quizCount: 0, quizIds: [] },
          { level: 4, quizCount: 0, quizIds: [] },
        ],
        quizCount: 1,
        quizCppFenceCount: 1,
        runnableQuizCppFenceCount: 1,
        sourceLinkCount: 2,
        sourceUrls: ['https://example.test/a', 'https://example.test/a'],
        practiceExerciseIds: ['exercise|1'],
        snippetVerifier: { path: 'scripts/verify-a-snippets.ts', declaredIds: ['case|1'] },
        practiceVerifier: { path: 'scripts/verify-a-practice.ts', declaredIds: ['exercise|1'] },
      }],
    }
    const rendered = renderCurriculumInventory(fixture)
    expect(rendered).toContain('`a\\|b`')
    expect(rendered.indexOf('https://example.test/a')).toBeLessThan(rendered.indexOf('https://example.test/b'))
    expect(rendered.endsWith(`${GENERATED_END}\n`)).toBe(true)
    expect(renderCurriculumInventory(fixture)).toBe(rendered)
  })

  it('requires exactly one generated marker pair and detects stale content', () => {
    const block = `${GENERATED_BEGIN}\nnew\n${GENERATED_END}\n`
    expect(replaceGeneratedBlock(`before\n${GENERATED_BEGIN}\nold\n${GENERATED_END}\nafter\n`, block)).toBe(`before\n${block}after\n`)
    expect(() => replaceGeneratedBlock('no markers', block)).toThrow(/exactly one generated inventory marker pair/)
    expect(() => replaceGeneratedBlock(`${GENERATED_BEGIN}\n${GENERATED_END}\n${GENERATED_BEGIN}\n${GENERATED_END}`, block)).toThrow(/exactly one generated inventory marker pair/)
    expect(() => replaceGeneratedBlock(`${GENERATED_END}\n${GENERATED_BEGIN}`, block)).toThrow(/out of order/)
  })
})

describe('real curriculum inventory', () => {
  it('collects all topics, stable IDs, verifier declarations, and practice parity', () => {
    const inventory = collectCurriculumInventory({ rootDir: process.cwd() })
    expect(inventory.topicCount).toBe(20)
    expect(inventory.lessonCount).toBe(20)
    expect(inventory.topics.map((topic) => topic.order)).toEqual([...Array(20)].map((_, index) => index + 1))
    expect(inventory.quizCount).toBe(413)
    expect(inventory.quizCppFenceCount).toBe(217)
    expect(inventory.runnableQuizCppFenceCount).toBe(54)
    expect(inventory.sourceLinkCount).toBe(830)
    expect(inventory.uniqueSourceUrlCount).toBe(235)
    expect(inventory.practiceExerciseCount).toBe(77)
    for (const topic of inventory.topics) {
      expect(topic.lessonFile).toBe(`lessons/${topic.slug}.md`)
      expect(topic.snippetVerifier.path).toMatch(/^scripts\/verify-.+-snippets\.ts$/)
      expect(topic.practiceVerifier.path).toMatch(/^scripts\/verify-.+-practice\.ts$/)
      expect(new Set(topic.snippetVerifier.declaredIds).size).toBe(topic.snippetVerifier.declaredIds.length)
      expect(new Set(topic.practiceVerifier.declaredIds).size).toBe(topic.practiceVerifier.declaredIds.length)
      expect(topic.practiceVerifier.declaredIds.slice().sort()).toEqual(topic.practiceExerciseIds.slice().sort())
      expect(topic.levels.every((level) => level.quizIds.length === level.quizCount)).toBe(true)
    }
  })

  it('matches the checked-in generated block byte-for-byte', () => {
    const inventory = collectCurriculumInventory({ rootDir: process.cwd() })
    const document = readFileSync('docs/curriculum-coverage.md', 'utf8')
    const expected = replaceGeneratedBlock(document, renderCurriculumInventory(inventory))
    expect(expected).toBe(document)
  })
})

