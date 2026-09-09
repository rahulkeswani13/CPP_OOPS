// RAII curriculum: re-export shim over the shared topic framework.
//
// The implementation lives in ./topic.ts. This module keeps every legacy
// name working so existing tests and deep imports keep passing without
// duplicating the pairing policy.

export {
  TOPIC_PAGES as RAII_PAGES,
  type TopicPage as RaiiPage,
  type LearningPage,
  isTopicPage as isRaiiPage,
  pageForLevel,
  type LearningUnit,
  type PracticeUnit,
  type CurriculumUnit,
  unitFragment,
  parseUnitFragment,
  type CurriculumBuild,
  buildLearningUnits,
  type PracticeBuild,
  buildPracticeUnits,
  allUnitKeys,
} from './topic.ts'
