// Operators curriculum policy, enforced as errors (not warnings).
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

const OPERATORS_CONFIG: TopicValidatorConfig = {
  lessonFile: '26-operators.md',
  practiceDir: 'operators',
  registryFile: 'src/practice/operators.ts',
}

export function validateOperatorsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, OPERATORS_CONFIG)
}
