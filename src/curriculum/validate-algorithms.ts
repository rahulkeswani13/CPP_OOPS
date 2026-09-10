// Algorithms curriculum policy, enforced as errors (not warnings).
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

const ALGORITHMS_CONFIG: TopicValidatorConfig = {
  lessonFile: '20-algorithms.md',
  practiceDir: 'algorithms',
  registryFile: 'src/practice/algorithms.ts',
}

export function validateAlgorithmsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, ALGORITHMS_CONFIG)
}
