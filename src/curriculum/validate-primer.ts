// Reading-primer curriculum policy, enforced as errors (not warnings).
//
// Thin alias over the shared implementation in ./validate-topic.ts so both
// curriculum validators stay identical. See that file for the policy.

import { validateTopicCurriculum } from './validate-topic.ts'
import type {
  CurriculumInputs,
  CurriculumIssue,
  TopicValidatorConfig,
} from './validate-topic.ts'

export type { CurriculumInputs, CurriculumIssue, TopicValidatorConfig }

const PRIMER_CONFIG: TopicValidatorConfig = {
  lessonFile: '00-reading-primer.md',
  practiceDir: 'primer',
  registryFile: 'src/practice/primer.ts',
}

export function validatePrimerCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, PRIMER_CONFIG)
}
