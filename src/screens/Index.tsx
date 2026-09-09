import { Link } from 'react-router-dom'
import { getLesson, getLessons } from '../lessons/load'
import { raiiExercises } from '../practice/raii'
import { primerExercises } from '../practice/primer'
import {
  allUnitKeys,
  buildLearningUnits,
  buildPracticeUnits,
} from '../curriculum/topic'
import { countUnitsDone, curriculumUnitId, primerUnitId, useQuizProgress } from '../progress'

export interface TopicEntry {
  slug: string
  title: string
  levels: string
}

export const TOPICS: TopicEntry[] = getLessons().map((e) => ({
  slug: e.slug,
  title: e.title,
  levels: e.lesson.sections.map((section) => section.level).join(', '),
}))

/** Practice registry per five-page topic slug. Progress namespaces stay
 *  per-topic (see src/progress.ts) so saved checkmarks keep counting. */
function exercisesForSlug(slug: string): readonly { directory: string; title: string }[] | null {
  if (slug === 'reading-primer') return primerExercises
  if (slug === 'raii') return raiiExercises
  return null
}

function unitIdForSlug(slug: string, page: string, unit: string): string {
  return slug === 'reading-primer' ? primerUnitId(page, unit) : curriculumUnitId(page, unit)
}

/** Blended curriculum completion (0–100) for a five-page topic slug,
 *  based on the current authored units. Unknown slugs score 0. */
export function blendedPercent(slug: string): number {
  const exercises = exercisesForSlug(slug)
  if (exercises === null) return 0
  const lesson = getLesson(slug)
  const learning = lesson !== undefined ? buildLearningUnits(lesson).learning : []
  const practice = buildPracticeUnits(exercises).units
  const ids = allUnitKeys(learning, practice).map((k) => unitIdForSlug(slug, k.page, k.id))
  return ids.length === 0 ? 0 : Math.floor(100 * countUnitsDone(ids) / ids.length)
}

/** Blended RAII curriculum completion (0–100): based on the current authored units. */
export function raiiBlendedPercent(): number {
  return blendedPercent('raii')
}

/** Blended reading-primer curriculum completion (0–100): based on the current authored units. */
export function primerBlendedPercent(): number {
  return blendedPercent('reading-primer')
}

function TopicLink({ slug, title, levels }: TopicEntry): React.JSX.Element {
  const to = slug === 'raii' ? '/t/raii/l1' : slug === 'reading-primer' ? '/t/reading-primer/l1' : `/t/${slug}`
  const suffix = slug === 'raii' || slug === 'reading-primer' ? ' · C++ practice' : ''
  return (
    <Link
      to={to}
      className="block min-h-[44px] rounded-[var(--radius)] border border-line bg-raised p-4 underline-offset-4 hover:underline"
    >
      {title}
      <span className="mt-1 block text-sm text-mid">{levels}{suffix}</span>
      {slug === 'raii' && (
        <span className="mt-1 block text-sm font-semibold text-accent" role="status">
          {raiiBlendedPercent()}% complete · learning and practice
        </span>
      )}
      {slug === 'reading-primer' && (
        <span className="mt-1 block text-sm font-semibold text-accent" role="status">
          {primerBlendedPercent()}% complete · learning and practice
        </span>
      )}
    </Link>
  )
}

export default function Index() {
  // Re-render live when any checkmark changes so the RAII percent stays fresh.
  useQuizProgress()
  return (
    <section aria-labelledby="index-heading">
      <h1 id="index-heading" className="text-3xl font-bold tracking-tight">
        Learn C++ OOPs, one topic at a time
      </h1>
      <p className="mt-3 max-w-[var(--measure)] text-mid">
        Start with the introductory lessons. The reading primer and RAII now
        continue through L4 with runnable C++ practice; the other topics
        currently cover L1.
      </p>
      {TOPICS.length === 0 ? (
        <p className="mt-8 rounded-[var(--radius)] border border-line bg-raised p-6 text-mid">
          No topics yet — lessons are on the way. Check back after the first
          content batch lands.
        </p>
      ) : (
        <ul className="mt-8 grid gap-3">
          {TOPICS.map((t) => (
            <li key={t.slug}>
              <TopicLink slug={t.slug} title={t.title} levels={t.levels} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
