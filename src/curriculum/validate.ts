// RAII curriculum policy, enforced as errors (not warnings).
//
// Thin alias over the shared implementation in ./validate-topic.ts so both
// curriculum validators stay identical. See that file for the policy.

import { validateTopicCurriculum } from './validate-topic.ts'
import type {
  CurriculumInputs,
  CurriculumIssue,
  TopicValidatorConfig,
} from './validate-topic.ts'

export type { CurriculumInputs, CurriculumIssue, TopicValidatorConfig }

const RAII_CONFIG: TopicValidatorConfig = {
  lessonFile: '04-raii.md',
  practiceDir: 'raii',
  registryFile: 'src/practice/raii.ts',
}

export function validateRaiiCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, RAII_CONFIG)
}
