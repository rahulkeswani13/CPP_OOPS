// Containers curriculum policy, enforced as errors (not warnings).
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

const CONTAINERS_CONFIG: TopicValidatorConfig = {
  lessonFile: '19-containers.md',
  practiceDir: 'containers',
  registryFile: 'src/practice/containers.ts',
}

export function validateContainersCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, CONTAINERS_CONFIG)
}
