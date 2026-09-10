// OOP-thinking curriculum policy, enforced as errors (not warnings).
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

const OOP_THINKING_CONFIG: TopicValidatorConfig = {
  lessonFile: '17-oop-thinking.md',
  practiceDir: 'oop-thinking',
  registryFile: 'src/practice/oop-thinking.ts',
}

export function validateOopThinkingCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, OOP_THINKING_CONFIG)
}
