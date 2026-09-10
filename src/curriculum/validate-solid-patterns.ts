// Solid-patterns curriculum policy, enforced as errors (not warnings).
//
// Thin alias over the shared implementation in ./validate-topic.ts so all
// curriculum validators stay identical. See that file for the policy.

import { validateTopicCurriculum } from './validate-topic.ts'
import type {
  CurriculumInputs,
  CurriculumIssue,
  TopicValidatorConfig,
} from './validate-topic.ts'

export type { CurriculumInputs, CurriculumIssue, TopicValidatorConfig }

const SOLID_PATTERNS_CONFIG: TopicValidatorConfig = {
  lessonFile: '29-solid-patterns.md',
  practiceDir: 'solid-patterns',
  registryFile: 'src/practice/solid-patterns.ts',
}

export function validateSolidPatternsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, SOLID_PATTERNS_CONFIG)
}
