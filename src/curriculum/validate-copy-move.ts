// Copy-move curriculum policy, enforced as errors (not warnings).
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

const COPY_MOVE_CONFIG: TopicValidatorConfig = {
  lessonFile: '23-copy-move.md',
  practiceDir: 'copy-move',
  registryFile: 'src/practice/copy-move.ts',
}

export function validateCopyMoveCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, COPY_MOVE_CONFIG)
}
