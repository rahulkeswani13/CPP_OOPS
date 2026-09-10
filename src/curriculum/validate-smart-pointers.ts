// Smart-pointers curriculum policy, enforced as errors (not warnings).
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

const SMART_POINTERS_CONFIG: TopicValidatorConfig = {
  lessonFile: '22-smart-pointers.md',
  practiceDir: 'smart-pointers',
  registryFile: 'src/practice/smart-pointers.ts',
}

export function validateSmartPointersCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, SMART_POINTERS_CONFIG)
}
