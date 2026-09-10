import { Link } from 'react-router-dom'
import { getLesson } from '../lessons/load'
import { TOPICS as REGISTRY_TOPICS, getTopic, isBuiltTopic } from '../curriculum/registry'
import { raiiExercises } from '../practice/raii'
import { primerExercises } from '../practice/primer'
import { controlFlowExercises } from '../practice/control-flow'
import { functionsExercises } from '../practice/functions'
import { headersExercises } from '../practice/headers'
import {
  allUnitKeys,
  buildLearningUnits,
  buildPracticeUnits,
} from '../curriculum/topic'
import { countUnitsDone, controlFlowUnitId, curriculumUnitId, functionsUnitId, headersUnitId, primerUnitId, useQuizProgress } from '../progress'

export interface TopicEntry {
  slug: string
  title: string
  levels: string
  order: number
  built: boolean
  /** Curriculum order of the prerequisite topic; 0 when there is none. */
  needs: number
}

/** All twenty curriculum topics in order. Built topics link to their
 *  five-page screens; the rest render gray until they ship. */
export const TOPICS: TopicEntry[] = [...REGISTRY_TOPICS]
  .sort((a, b) => a.order - b.order)
  .map((t) => {
    const lesson = getLesson(t.slug)
    const first = t.prerequisites[0]
    return {
      slug: t.slug,
      title: t.title,
      levels: lesson !== undefined ? lesson.sections.map((section) => section.level).join(', ') : '',
      order: t.order,
      built: isBuiltTopic(t.slug),
      needs: first === undefined ? 0 : (getTopic(first)?.order ?? 0),
    }
  })

/** Practice registry per five-page topic slug. Progress namespaces stay
 *  per-topic (see src/progress.ts) so saved checkmarks keep counting. */
function exercisesForSlug(slug: string): readonly { directory: string; title: string }[] | null {
  if (slug === 'reading-primer') return primerExercises
  if (slug === 'control-flow') return controlFlowExercises
  if (slug === 'functions') return functionsExercises
  if (slug === 'headers') return headersExercises
  if (slug === 'raii') return raiiExercises
  return null
}

function unitIdForSlug(slug: string, page: string, unit: string): string {
  if (slug === 'reading-primer') return primerUnitId(page, unit)
  if (slug === 'control-flow') return controlFlowUnitId(page, unit)
  if (slug === 'functions') return functionsUnitId(page, unit)
  if (slug === 'headers') return headersUnitId(page, unit)
  return curriculumUnitId(page, unit)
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

/** Blended control-flow curriculum completion (0–100): based on the current authored units. */
export function controlFlowBlendedPercent(): number {
  return blendedPercent('control-flow')
}

/** Blended functions curriculum completion (0–100): based on the current authored units. */
export function functionsBlendedPercent(): number {
  return blendedPercent('functions')
}

/** Blended headers curriculum completion (0–100): based on the current authored units. */
export function headersBlendedPercent(): number {
  return blendedPercent('headers')
}

/** Slugs with a five-page curriculum screen (learning + practice). */
function isFivePageSlug(slug: string): boolean {
  return slug === 'raii' || slug === 'reading-primer' || slug === 'control-flow' || slug === 'functions' || slug === 'headers'
}

function TopicLink({ slug, title, levels, order, built, needs }: TopicEntry): React.JSX.Element {
  if (!built) {
    return (
      <div
        aria-disabled="true"
        className="block min-h-[44px] rounded-[var(--radius)] border border-line bg-raised p-4 opacity-60"
      >
        {title}
        <span className="mt-1 block text-sm text-mid">
          Topic {order} of 20 · Coming soon{needs > 0 ? ` · After Topic ${needs}` : ''}
        </span>
      </div>
    )
  }
  const to = isFivePageSlug(slug) ? `/t/${slug}/l1` : `/t/${slug}`
  const suffix = isFivePageSlug(slug) ? ' · C++ practice' : ''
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
      {slug === 'control-flow' && (
        <span className="mt-1 block text-sm font-semibold text-accent" role="status">
          {controlFlowBlendedPercent()}% complete · learning and practice
        </span>
      )}
      {slug === 'functions' && (
        <span className="mt-1 block text-sm font-semibold text-accent" role="status">
          {functionsBlendedPercent()}% complete · learning and practice
        </span>
      )}
      {slug === 'headers' && (
        <span className="mt-1 block text-sm font-semibold text-accent" role="status">
          {headersBlendedPercent()}% complete · learning and practice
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
        Start with the introductory lessons. Five topics are built through L4
        with runnable C++ practice; the rest of the twenty arrive in
        curriculum order.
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
              <TopicLink slug={t.slug} title={t.title} levels={t.levels} order={t.order} built={t.built} needs={t.needs} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
