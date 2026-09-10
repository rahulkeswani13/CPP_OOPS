// Project-engineering curriculum policy, enforced as errors (not warnings).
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

const PROJECT_ENGINEERING_CONFIG: TopicValidatorConfig = {
  lessonFile: '30-project-engineering.md',
  practiceDir: 'project-engineering',
  registryFile: 'src/practice/project-engineering.ts',
}

export function validateProjectEngineeringCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, PROJECT_ENGINEERING_CONFIG)
}
