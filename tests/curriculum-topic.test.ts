import { describe, expect, it } from 'vitest'
import { getLesson } from '../src/lessons/load'
import { buildLearningUnits, buildPracticeUnits } from '../src/curriculum/topic'
import { primerExercises } from '../src/practice/primer'
import { raiiExercises } from '../src/practice/raii'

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
