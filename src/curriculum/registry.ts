import { getLesson } from '../lessons/load'
import { getTopicRuntime } from './topic-runtime'

export interface TopicEntry {
  /** Matches the lesson frontmatter `id:` and the `/t/:slug` URL segment. */
  slug: string
  /** Curriculum order position (1–20), from docs/full-curriculum-plan.md. */
  order: number
  /** Short card title; built topics reuse their lesson titles. */
  title: string
  /** Slugs that must be completed first; [] for module 01. */
  prerequisites: readonly string[]
  /** Five-page structure: l1–l4 + practice. All topics keep all five. */
  pages: readonly ['l1', 'l2', 'l3', 'l4', 'practice']
}

const PAGES: readonly ['l1', 'l2', 'l3', 'l4', 'practice'] = ['l1', 'l2', 'l3', 'l4', 'practice']

function entry<const Slug extends string>(
  slug: Slug,
  order: number,
  title: string,
  prerequisites: readonly string[],
): TopicEntry & { readonly slug: Slug } {
  return { slug, order, title, prerequisites, pages: PAGES }
}

export const TOPICS = [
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
] as const satisfies readonly TopicEntry[]

/** Literal union of every registry slug; runtime tables must cover all of them. */
export type TopicSlug = (typeof TOPICS)[number]['slug']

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
    (getTopicRuntime(slug)?.exercises.length ?? 0) > 0
}
