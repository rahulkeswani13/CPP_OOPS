// Templates-concepts curriculum policy, enforced as errors (not warnings).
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

const TEMPLATES_CONCEPTS_CONFIG: TopicValidatorConfig = {
  lessonFile: '27-templates-concepts.md',
  practiceDir: 'templates-concepts',
  registryFile: 'src/practice/templates-concepts.ts',
}

export function validateTemplatesConceptsCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, TEMPLATES_CONCEPTS_CONFIG)
}
