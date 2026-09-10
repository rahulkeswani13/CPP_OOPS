// Polymorphism curriculum policy, enforced as errors (not warnings).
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

const POLYMORPHISM_CONFIG: TopicValidatorConfig = {
  lessonFile: '25-polymorphism.md',
  practiceDir: 'polymorphism',
  registryFile: 'src/practice/polymorphism.ts',
}

export function validatePolymorphismCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, POLYMORPHISM_CONFIG)
}
