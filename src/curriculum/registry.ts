export interface TopicEntry {
  /** Matches the lesson frontmatter `id:` and the `/t/:slug` URL segment. */
  slug: string
  /** Curriculum order position (1–20), from docs/full-curriculum-plan.md. */
  order: number
  /** Slugs that must be completed first; [] for module 01. */
  prerequisites: string[]
  /** Five-page structure: l1–l4 + practice. All topics keep all five. */
  pages: readonly ['l1', 'l2', 'l3', 'l4', 'practice']
}

export const TOPICS: readonly TopicEntry[] = [
  { slug: 'reading-primer', order: 1, prerequisites: [], pages: ['l1', 'l2', 'l3', 'l4', 'practice'] },
  { slug: 'raii', order: 9, prerequisites: ['reading-primer'], pages: ['l1', 'l2', 'l3', 'l4', 'practice'] },
]

export function getTopic(slug: string): TopicEntry | undefined {
  return TOPICS.find((t) => t.slug === slug)
}
