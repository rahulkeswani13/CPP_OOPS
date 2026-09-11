import { getLesson } from '../lessons/load'
import { primerExercises } from '../practice/primer'
import { controlFlowExercises } from '../practice/control-flow'
import { functionsExercises } from '../practice/functions'
import { headersExercises } from '../practice/headers'
import { raiiExercises } from '../practice/raii'
import { oopThinkingExercises } from '../practice/oop-thinking'
import { constructorsExercises } from '../practice/constructors'
import { containersExercises } from '../practice/containers'
import { algorithmsExercises } from '../practice/algorithms'
import { exceptionsExercises } from '../practice/exceptions'
import { smartPointersExercises } from '../practice/smart-pointers'
import { copyMoveExercises } from '../practice/copy-move'
import { sharedOwnershipExercises } from '../practice/shared-ownership'
import { polymorphismExercises } from '../practice/polymorphism'
import { operatorsExercises } from '../practice/operators'
import { templatesConceptsExercises } from '../practice/templates-concepts'
import { constSafetyExercises } from '../practice/const-safety'
import { solidPatternsExercises } from '../practice/solid-patterns'
import { projectEngineeringExercises } from '../practice/project-engineering'
import { threadsExercises } from '../practice/threads'

export interface TopicEntry {
  /** Matches the lesson frontmatter `id:` and the `/t/:slug` URL segment. */
  slug: string
  /** Curriculum order position (1–20), from docs/full-curriculum-plan.md. */
  order: number
  /** Short card title; built topics reuse their lesson titles. */
  title: string
  /** Slugs that must be completed first; [] for module 01. */
  prerequisites: string[]
  /** Five-page structure: l1–l4 + practice. All topics keep all five. */
  pages: readonly ['l1', 'l2', 'l3', 'l4', 'practice']
}

const PAGES: readonly ['l1', 'l2', 'l3', 'l4', 'practice'] = ['l1', 'l2', 'l3', 'l4', 'practice']

function entry(
  slug: string,
  order: number,
  title: string,
  prerequisites: string[],
): TopicEntry {
  return { slug, order, title, prerequisites, pages: PAGES }
}

export const TOPICS: readonly TopicEntry[] = [
  entry('reading-primer', 1, 'Reading C++: a tiny primer', []),
  entry('control-flow', 2, 'Control flow and bounded iteration', ['reading-primer']),
  entry('functions', 3, 'Functions, references, and borrowing', ['control-flow']),
  entry('headers', 4, 'Files, namespaces, and the build', ['functions']),
  entry('oop-thinking', 5, 'Values, objects, and encapsulation', ['headers']),
  entry('constructors', 6, 'Construction, destruction, and lifetime', ['oop-thinking']),
  entry('containers', 7, 'Sequences, text, and containers', ['constructors']),
  entry('algorithms', 8, 'Iterators, algorithms, and lookup', ['containers']),
  entry('raii', 9, 'RAII: ownership, cleanup, and failure', ['reading-primer']),
  entry('exceptions', 10, 'Errors, exceptions, and unwinding', ['raii']),
  entry('smart-pointers', 11, 'Dynamic storage and unique ownership', ['exceptions']),
  entry('copy-move', 12, 'Copy, move, and owning values', ['smart-pointers']),
  entry('shared-ownership', 13, 'Shared ownership and observation', ['copy-move']),
  entry('polymorphism', 14, 'Inheritance, polymorphism, interfaces', ['shared-ownership']),
  entry('operators', 15, 'Operators and value semantics', ['polymorphism']),
  entry('templates-concepts', 16, 'Templates and concepts', ['operators']),
  entry('const-safety', 17, 'Const, views, and API contracts', ['templates-concepts']),
  entry('solid-patterns', 18, 'Design, patterns, and testability', ['const-safety']),
  entry('project-engineering', 19, 'Build, test, and maintain a program', ['solid-patterns']),
  entry('threads', 20, 'Threads and synchronization', ['project-engineering']),
]

export function getTopic(slug: string): TopicEntry | undefined {
  return TOPICS.find((t) => t.slug === slug)
}

/** Previous and next topic in registry order. The unit footer and the topic
 *  footer both read these, so adding a topic cannot leave a hand-written
 *  neighbour behind. */
export interface TopicNeighbours {
  prev: TopicEntry | undefined
  next: TopicEntry | undefined
}

export function neighbourTopics(slug: string): TopicNeighbours {
  const index = TOPICS.findIndex((topic) => topic.slug === slug)
  if (index === -1) return { prev: undefined, next: undefined }
  return { prev: TOPICS[index - 1], next: TOPICS[index + 1] }
}

function practiceCount(slug: string): number {
  if (slug === 'reading-primer') return primerExercises.length
  if (slug === 'control-flow') return controlFlowExercises.length
  if (slug === 'functions') return functionsExercises.length
  if (slug === 'headers') return headersExercises.length
  if (slug === 'raii') return raiiExercises.length
  if (slug === 'oop-thinking') return oopThinkingExercises.length
  if (slug === 'constructors') return constructorsExercises.length
  if (slug === 'containers') return containersExercises.length
  if (slug === 'algorithms') return algorithmsExercises.length
  if (slug === 'exceptions') return exceptionsExercises.length
  if (slug === 'smart-pointers') return smartPointersExercises.length
  if (slug === 'copy-move') return copyMoveExercises.length
  if (slug === 'shared-ownership') return sharedOwnershipExercises.length
  if (slug === 'polymorphism') return polymorphismExercises.length
  if (slug === 'operators') return operatorsExercises.length
  if (slug === 'templates-concepts') return templatesConceptsExercises.length
  if (slug === 'const-safety') return constSafetyExercises.length
  if (slug === 'solid-patterns') return solidPatternsExercises.length
  if (slug === 'project-engineering') return projectEngineeringExercises.length
  if (slug === 'threads') return threadsExercises.length
  return 0
}

/** True when the topic ships the full five-page experience: assessed units
 *  on every level L1–L4 plus at least one practice exercise. Legacy L1-only
 *  lessons and unbuilt curriculum rows are not built: the index shows them
 *  gray and the routes keep serving the legacy screens. */
export function isBuiltTopic(slug: string): boolean {
  const lesson = getLesson(slug)
  if (lesson === undefined) return false
  const assessed = new Set(
    lesson.sections.filter((section) => section.quizzes.length > 0).map((section) => section.level),
  )
  return (['L1', 'L2', 'L3', 'L4'] as const).every((level) => assessed.has(level)) &&
    practiceCount(slug) > 0
}
