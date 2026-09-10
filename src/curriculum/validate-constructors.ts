// Constructors curriculum policy, enforced as errors (not warnings).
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

const CONSTRUCTORS_CONFIG: TopicValidatorConfig = {
  lessonFile: '18-constructors.md',
  practiceDir: 'constructors',
  registryFile: 'src/practice/constructors.ts',
}

export function validateConstructorsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, CONSTRUCTORS_CONFIG)
}
