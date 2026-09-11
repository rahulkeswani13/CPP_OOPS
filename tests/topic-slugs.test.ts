import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TOPICS } from '../src/curriculum/registry'

describe('e2e topic list', () => {
  it('matches the registry order exactly', () => {
    const source = readFileSync('tests/e2e/topics.spec.ts', 'utf8')
    const block = /const SLUGS = \[([\s\S]*?)\] as const;/.exec(source)
    expect(block, 'SLUGS literal not found in tests/e2e/topics.spec.ts').not.toBeNull()
    const listed = [...(block?.[1] ?? '').matchAll(/'([^']+)'/g)].map((match) => match[1])
    expect(listed).toEqual(TOPICS.map((topic) => topic.slug))
  })
})
