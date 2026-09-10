// Shared-ownership curriculum policy, enforced as errors (not warnings).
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

const SHARED_OWNERSHIP_CONFIG: TopicValidatorConfig = {
  lessonFile: '24-shared-ownership.md',
  practiceDir: 'shared-ownership',
  registryFile: 'src/practice/shared-ownership.ts',
}

export function validateSharedOwnershipCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, SHARED_OWNERSHIP_CONFIG)
}
