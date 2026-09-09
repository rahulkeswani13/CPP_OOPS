// RAII five-page curriculum: L1–L4 learning pages plus C++ Practice.
// One unit at a time, unit navigator, Previous/Next, five-page nav.
// Correct-only completion in the raii@curriculum-v3 namespace: a correct
// submission marks the unit done; wrong answers and solution reveals
// earn nothing; a later correct retry completes it. Practice credit comes
// from the self-reported "My tests pass" checkbox, which can be unchecked.

import { useEffect, useRef } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getLesson } from '../lessons/load'
import type { Lesson as ViewLesson, LessonSection } from '../components/types'
import { QuizRenderer, renderBody } from './Topic'
import { PracticeDownloadButton, PracticeExerciseCard, PracticeSetupDetails } from '../components/RaiiPractice';
import { raiiExercises } from '../practice/raii'
import {
  RAII_PAGES,
  allUnitKeys,
  buildLearningUnits,
  buildPracticeUnits,
  isRaiiPage,
  pageForLevel,
  parseUnitFragment,
  unitFragment,
  type LearningPage,
  type RaiiPage,
} from '../curriculum/raii'
import {
  countUnitsDone,
  curriculumUnitId,
  setUnitDone,
  useQuizProgress,
} from '../progress'

const PAGE_META: Record<RaiiPage, { heading: string; intro: string }> = {
  l1: {
    heading: 'L1 — Scope and ownership',
    intro: 'Meet resources, owners, and scope. Learn who cleans up, when, and why the destructor is the mechanism.',
  },
  l2: {
    heading: 'L2 — Safe resource owners',
    intro: 'Build owners that cannot leak, double-release, or copy by accident. Reach for the standard tools first.',
  },
  l3: {
    heading: 'L3 — Exceptions and lifetime pitfalls',
    intro: 'Trace what happens when construction fails, destructors throw, and borrowers outlive owners.',
  },
  l4: {
    heading: 'L4 — Moves and interview design',
    intro: 'Transfer ownership with moves, choose Rule of Five versus Rule of Zero, and design an exception-safe update.',
  },
  practice: {
    heading: 'C++ Practice',
    intro: 'Downloadable C++20 exercises with automated tests. Nothing runs in this page — compile locally.',
  },
}

const PAGE_ORDER: readonly RaiiPage[] = RAII_PAGES

/** Legacy anchors from the single-page RAII lesson map to their new page. */
const LEGACY_HASH_TO_PAGE: Record<string, RaiiPage> = {
  '#raii-L1': 'l1',
  '#raii-L2': 'l2',
  '#raii-L3': 'l3',
  '#raii-L4': 'l4',
  '#raii-practice': 'practice',
}

export function RaiiRedirect(): React.JSX.Element {
  const { hash } = useLocation()
  const page = LEGACY_HASH_TO_PAGE[hash] ?? 'l1'
  return <Navigate to={`/t/raii/${page}`} replace />
}

function sectionForPage(lesson: ViewLesson, page: LearningPage): LessonSection | undefined {
  return lesson.sections.find((section) => pageForLevel(section.level) === page)
}

function PageNav({ counts, totals }: { counts: Record<RaiiPage, number>; totals: Record<RaiiPage, number> }): React.JSX.Element {
  return (
    <nav aria-label="RAII pages" className="mt-5 border-y border-line py-3">
      <ul className="flex flex-wrap gap-x-6 gap-y-1">
        {PAGE_ORDER.map((page) => (
          <li key={page}>
            <Link
              to={`/t/raii/${page}`}
              className="inline-flex min-h-[44px] items-center underline underline-offset-4"
            >
              {page === 'practice' ? 'Practice' : page.toUpperCase()} · {counts[page] ?? 0}/{totals[page]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function UnitNavigator({
  page,
  units,
  doneIds,
  selectedId,
}: {
  page: RaiiPage
  units: Array<{ id: string; title: string }>
  doneIds: ReadonlySet<string>
  selectedId: string | null
}): React.JSX.Element {
  const navigate = useNavigate()
  return (
    <nav aria-label="Units on this page" className="mt-5">
      <ol className="flex flex-wrap gap-2">
        {units.map((unit, i) => {
          const done = doneIds.has(curriculumUnitId(page, unit.id))
          const selected = unit.id === selectedId
          return (
            <li key={unit.id}>
              <button
                type="button"
                aria-current={selected ? 'true' : undefined}
                aria-label={`Unit ${i + 1}: ${unit.title}${done ? ' (completed)' : ''}`}
                title={unit.title}
                onClick={() => navigate(`#${unitFragment(page, unit.id)}`)}
                className={[
                  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius)] border px-3 font-semibold',
                  selected ? 'border-accent' : 'border-line',
                ].join(' ')}
              >
                {i + 1}{done ? ' ✓' : ''}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function LearningUnitView({
  lesson,
  page,
  index,
  unitId,
}: {
  lesson: ViewLesson
  page: LearningPage
  index: number
  unitId: string
}): React.JSX.Element | null {
  const section = sectionForPage(lesson, page)
  const proseBlocks = section?.blocks?.filter((b) => b.kind === 'prose') ?? []
  const prose = proseBlocks[index]
  const quiz = section?.quizzes[index]
  const key = curriculumUnitId(page, unitId)
  if (prose === undefined || prose.kind !== 'prose' || quiz === undefined) return null
  const done = countUnitsDone([key]) > 0
  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold">{prose.heading}</h3>
      {renderBody(prose, `${page}-unit-${index}`)}
      {prose.sources.length > 0 && (
        <ul aria-label={`Sources for ${prose.heading}`} className="mt-3 flex flex-wrap gap-x-5 text-sm text-mid">
          {prose.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-hi">{source.title}</a>
            </li>
          ))}
        </ul>
      )}
      <div key={unitId} className="mt-5">
        <QuizRenderer
          quiz={quiz}
          onResult={(correct) => {
            if (correct) setUnitDone(key, true)
          }}
        />
      </div>
      {done && (
        <p role="status" className="mt-3 font-semibold text-accent">
          Unit completed
        </p>
      )}
    </div>
  )
}

function PracticeUnitView({
  exerciseId,
}: {
  exerciseId: string
}): React.JSX.Element | null {
  useQuizProgress()
  const exercise = raiiExercises.find((e) => e.directory === exerciseId)
  const key = curriculumUnitId('practice', exerciseId)
  if (exercise === undefined) return null
  return (
    <div className="mt-8">
      <PracticeExerciseCard directory={exercise.directory} />
      <label className="mt-4 flex min-h-[44px] w-fit cursor-pointer items-center gap-2 rounded-[var(--radius)] border border-line bg-raised px-4">
        <input
          type="checkbox"
          checked={countUnitsDone([key]) > 0}
          onChange={(e) => setUnitDone(key, e.target.checked)}
          className="h-5 w-5 accent-[var(--accent)]"
        />
        <span className="font-semibold">My tests pass.</span>
      </label>
      <p className="mt-2 text-sm text-mid">
        Self-reported local verification — nothing runs in this page. Uncheck to withdraw the credit.
      </p>
    </div>
  )
}

export default function RaiiPage(): React.JSX.Element {
  const { page: pageParam } = useParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)
  useQuizProgress()

  if (pageParam === undefined || !isRaiiPage(pageParam)) {
    return <Navigate to="/t/raii/l1" replace />
  }
  const page: RaiiPage = pageParam

  const lesson = getLesson('raii')
  const learning = lesson !== undefined ? buildLearningUnits(lesson).learning : []
  const practice = buildPracticeUnits(raiiExercises).units

  const pageUnits: Array<{ id: string; title: string }> = page === 'practice'
    ? practice.map((u) => ({ id: u.id, title: u.title }))
    : learning.filter((u) => u.page === page).map((u) => ({ id: u.id, title: u.title }))

  const parsed = parseUnitFragment(hash)
  const selected = parsed !== null && parsed.page === page
    ? (pageUnits.find((u) => u.id === parsed.id) ?? null)
    : null
  const current = selected ?? pageUnits[0] ?? null
  const currentIndex = current !== null ? pageUnits.findIndex((u) => u.id === current.id) : -1

  // Canonicalize missing or foreign fragments so refresh and direct links
  // always retain the selected unit.
  useEffect(() => {
    if (current !== null && (parsed === null || parsed.page !== page || selected === null)) {
      navigate(`#${unitFragment(page, current.id)}`, { replace: true })
    }
  }, [page, hash]) // eslint-disable-line react-hooks/exhaustive-deps

  // Move focus to the unit heading when the selected unit changes.
  const currentId = current?.id ?? null
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [currentId])

  const allKeys = allUnitKeys(learning, practice)
  const allIds = allKeys.map((k) => curriculumUnitId(k.page, k.id))
  const totalDone = countUnitsDone(allIds)
  const totalPercent = allIds.length === 0 ? 0 : Math.floor(100 * totalDone / allIds.length)

  const totals = {} as Record<RaiiPage, number>
  const counts = {} as Record<RaiiPage, number>
  for (const p of PAGE_ORDER) {
    const ids = allKeys.filter((k) => k.page === p).map((k) => curriculumUnitId(k.page, k.id))
    totals[p] = ids.length
    counts[p] = countUnitsDone(ids)
  }
  const doneIds = new Set(
    pageUnits.filter((u) => countUnitsDone([curriculumUnitId(page, u.id)]) > 0).map((u) => curriculumUnitId(page, u.id)),
  )
  const pageDone = counts[page] ?? 0

  const prev = currentIndex > 0 ? pageUnits[currentIndex - 1] : null
  const next = currentIndex >= 0 && currentIndex < pageUnits.length - 1 ? pageUnits[currentIndex + 1] : null

  return (
    <article aria-labelledby="raii-page-heading">
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center text-mid underline-offset-4 hover:underline"
      >
        &larr; All topics
      </Link>
      <h1 id="raii-page-heading" className="mt-2 text-3xl font-bold tracking-tight">
        RAII · {PAGE_META[page].heading}
      </h1>
      <p className="mt-3 max-w-[var(--measure)] text-mid">{PAGE_META[page].intro}</p>
      <p className="mt-3 text-sm font-semibold" role="status">
        {totalPercent}% complete across RAII · this page {pageDone}/{totals[page]}
      </p>
      <PageNav counts={counts} totals={totals} />
      {page === 'practice' && (
        <>
          <PracticeSetupDetails />
          <div className="mt-2"><PracticeDownloadButton /></div>
        </>
      )}
      {current === null ? (
        <p className="mt-8 rounded-[var(--radius)] border border-line bg-raised p-6 text-mid">
          Curriculum units for this page have not landed yet. The framework is ready; content fills it in next.
        </p>
      ) : (
        <>
          <UnitNavigator page={page} units={pageUnits} doneIds={doneIds} selectedId={current.id} />
          <h2 ref={headingRef} tabIndex={-1} className="mt-8 text-2xl font-bold tracking-tight outline-none">
            Unit {currentIndex + 1}: {current.title}
          </h2>
          {page === 'practice' ? (
            <PracticeUnitView exerciseId={current.id} />
          ) : lesson !== undefined ? (
            <LearningUnitView lesson={lesson} page={page} index={currentIndex} unitId={current.id} />
          ) : null}
          <nav aria-label="Previous and next units" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">
            {prev !== undefined && prev !== null ? (
              <button
                type="button"
                onClick={() => navigate(`#${unitFragment(page, prev.id)}`)}
                className="inline-flex min-h-[44px] items-center underline underline-offset-4"
              >
                ← {prev.title}
              </button>
            ) : <span />}
            {next !== undefined && next !== null ? (
              <button
                type="button"
                onClick={() => navigate(`#${unitFragment(page, next.id)}`)}
                className="inline-flex min-h-[44px] items-center underline underline-offset-4"
              >
                {next.title} →
              </button>
            ) : <span />}
          </nav>
        </>
      )}
      <nav aria-label="Continue learning" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">
        <Link to="/t/constructors" className="inline-flex min-h-[44px] items-center underline underline-offset-4">← Constructors</Link>
        <Link to="/t/copy-move" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Next: copy and move →</Link>
      </nav>
    </article>
  )
}
