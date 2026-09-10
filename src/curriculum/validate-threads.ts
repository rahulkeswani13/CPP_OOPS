// Threads curriculum policy, enforced as errors (not warnings).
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

const THREADS_CONFIG: TopicValidatorConfig = {
  lessonFile: '31-threads.md',
  practiceDir: 'threads',
  registryFile: 'src/practice/threads.ts',
}

export function validateThreadsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, THREADS_CONFIG)
}
