// Headers curriculum policy, enforced as errors (not warnings).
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

const HEADERS_CONFIG: TopicValidatorConfig = {
  lessonFile: '16-headers.md',
  practiceDir: 'headers',
  registryFile: 'src/practice/headers.ts',
}

export function validateHeadersCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, HEADERS_CONFIG)
}
