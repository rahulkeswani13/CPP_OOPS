// Exceptions curriculum policy, enforced as errors (not warnings).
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

const EXCEPTIONS_CONFIG: TopicValidatorConfig = {
  lessonFile: '21-exceptions.md',
  practiceDir: 'exceptions',
  registryFile: 'src/practice/exceptions.ts',
}

export function validateExceptionsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, EXCEPTIONS_CONFIG)
}
