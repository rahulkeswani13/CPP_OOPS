// Functions curriculum policy, enforced as errors (not warnings).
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

const FUNCTIONS_CONFIG: TopicValidatorConfig = {
  lessonFile: '15-functions.md',
  practiceDir: 'functions',
  registryFile: 'src/practice/functions.ts',
}

export function validateFunctionsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, FUNCTIONS_CONFIG)
}
