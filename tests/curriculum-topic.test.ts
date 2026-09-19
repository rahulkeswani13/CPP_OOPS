import { describe, expect, it } from 'vitest'
import { getLesson } from '../src/lessons/load'
import { buildLearningUnits, buildPracticeUnits } from '../src/curriculum/topic'
import { getTopic, TOPICS, isBuiltTopic, neighbourTopics } from '../src/curriculum/registry'
import { getTopicRuntime, TOPIC_RUNTIME } from '../src/curriculum/topic-runtime'
import { primerExercises } from '../src/practice/primer'
import { raiiExercises } from '../src/practice/raii'

describe('topic registry order', () => {
  it('registers control-flow second with reading-primer as prerequisite', () => {
    expect(getTopic('control-flow')).toMatchObject({ order: 2, prerequisites: ['reading-primer'] })
  })
  it('registers all twenty curriculum slugs in plan order', () => {
    expect(TOPICS.map((t) => t.slug)).toEqual([
      'reading-primer', 'control-flow', 'functions', 'headers', 'oop-thinking',
      'constructors', 'containers', 'algorithms', 'raii', 'exceptions',
      'smart-pointers', 'copy-move', 'shared-ownership', 'polymorphism',
      'operators', 'templates-concepts', 'const-safety', 'solid-patterns',
      'project-engineering', 'threads',
    ])
  })
  it('marks all twenty five-page topics built', () => {
    for (const slug of ['reading-primer', 'control-flow', 'functions', 'headers', 'oop-thinking',
      'constructors', 'containers', 'algorithms', 'raii', 'exceptions',
      'smart-pointers', 'copy-move', 'shared-ownership', 'polymorphism',
      'operators', 'templates-concepts', 'const-safety', 'solid-patterns',
      'project-engineering', 'threads']) {
      expect(isBuiltTopic(slug)).toBe(true)
    }
  })
})

describe('generic topic framework', () => {
  it('builds identical primer learning units to the legacy builder', async () => {
    const { buildLearningUnits: legacy } = await import('../src/curriculum/primer')
    const lesson = getLesson('reading-primer')
    if (lesson === undefined) throw new Error('missing reading-primer lesson')
    expect(buildLearningUnits(lesson)).toEqual(legacy(lesson))
  })
  it('builds identical raii learning units to the legacy builder', async () => {
    const { buildLearningUnits: legacy } = await import('../src/curriculum/raii')
    const lesson = getLesson('raii')
    if (lesson === undefined) throw new Error('missing raii lesson')
    expect(buildLearningUnits(lesson)).toEqual(legacy(lesson))
  })
  it('builds practice units for both registries', () => {
    expect(buildPracticeUnits(primerExercises).units.length).toBeGreaterThan(0)
    expect(buildPracticeUnits(raiiExercises).units.length).toBeGreaterThan(0)
  })
})

describe('topic neighbours', () => {
  it('walks the registry order and stops at both ends', () => {
    expect(neighbourTopics('reading-primer').prev).toBeUndefined()
    expect(neighbourTopics('reading-primer').next?.slug).toBe('control-flow')
    expect(neighbourTopics('threads').next).toBeUndefined()
    expect(neighbourTopics('threads').prev?.slug).toBe('project-engineering')
    expect(neighbourTopics('not-a-topic')).toEqual({ prev: undefined, next: undefined })
  })

  it('matches registry adjacency for all twenty topics', () => {
    TOPICS.forEach((topic, i) => {
      const { prev, next } = neighbourTopics(topic.slug)
      expect(prev?.slug).toBe(i > 0 ? TOPICS[i - 1]?.slug : undefined)
      expect(next?.slug).toBe(i < TOPICS.length - 1 ? TOPICS[i + 1]?.slug : undefined)
    })
  })
})

describe('topic runtime table', () => {
  it('has exactly one runtime entry for every registry slug', () => {
    expect(Object.keys(TOPIC_RUNTIME).sort()).toEqual(TOPICS.map((topic) => topic.slug).sort())
  })

  it('provides screen config and exercises for every topic, with RAII as the only special practice', () => {
    for (const topic of TOPICS) {
      const runtime = getTopicRuntime(topic.slug)
      expect(runtime).toBeDefined()
      expect(runtime?.screen.meta).toEqual(expect.objectContaining({ l1: expect.any(Object), l2: expect.any(Object), l3: expect.any(Object), l4: expect.any(Object), practice: expect.any(Object) }))
      expect(runtime?.exercises.length).toBeGreaterThan(0)
      expect(runtime?.practice.kind).toBe(topic.slug === 'raii' ? 'raii' : 'bundle')
    }
  })

  it('does not silently resolve an unknown slug', () => {
    expect(getTopicRuntime('not-a-topic')).toBeUndefined()
  })

  it('keeps every unit-ID namespace stable', () => {
    for (const topic of TOPICS) {
      const expectedNamespace = topic.slug === 'raii' ? 'raii@curriculum-v3' : `${topic.slug}@curriculum-v1`
      expect(getTopicRuntime(topic.slug)?.unitId('l2', 'stable-probe')).toBe(`${expectedNamespace}#l2#stable-probe`)
    }
  })
})
