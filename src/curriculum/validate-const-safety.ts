// Const-safety curriculum policy, enforced as errors (not warnings).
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

const CONST_SAFETY_CONFIG: TopicValidatorConfig = {
  lessonFile: '28-const-safety.md',
  practiceDir: 'const-safety',
  registryFile: 'src/practice/const-safety.ts',
}

export function validateConstSafetyCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, CONST_SAFETY_CONFIG)
}
