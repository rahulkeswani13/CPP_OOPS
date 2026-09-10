// Control-flow curriculum policy, enforced as errors (not warnings).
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

const CONTROL_FLOW_CONFIG: TopicValidatorConfig = {
  lessonFile: '14-control-flow.md',
  practiceDir: 'control-flow',
  registryFile: 'src/practice/control-flow.ts',
}

export function validateControlFlowCurriculum(inputs: CurriculumInputs): CurriculumIssue[] {
  return validateTopicCurriculum(inputs, CONTROL_FLOW_CONFIG)
}
