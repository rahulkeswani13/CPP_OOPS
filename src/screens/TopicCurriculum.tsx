// Shared five-page topic curriculum: L1–L4 learning pages plus C++ Practice.
// One unit at a time, unit navigator, Previous/Next, five-page nav.
// Rendered per topic via the `slug` prop (`reading-primer`, `raii`, …).
// Correct-only completion: a correct submission marks the unit done; wrong
// answers and solution reveals earn nothing; a later correct retry completes
// it. Practice credit comes from the self-reported "My tests pass" checkbox,
// which can be unchecked. Per-topic namespaces in src/progress.ts are never
// renamed so saved checkmarks survive the shared screen.

import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getLesson } from '../lessons/load'
import type { Lesson as ViewLesson, LessonSection } from '../components/types'
import CodeBlock from '../components/CodeBlock'
import { QuizRenderer, renderBody } from './Topic'
import TopicPage from './TopicPage'
import { createPracticeArchive } from '../practice/archive'
import { primerExercises, primerFiles } from '../practice/primer'
import { raiiExercises } from '../practice/raii'
import {
  PracticeDownloadButton as RaiiDownloadButton,
  PracticeExerciseCard as RaiiExerciseCard,
  PracticeSetupDetails as RaiiSetupDetails,
} from '../components/RaiiPractice'
import {
  TOPIC_PAGES,
  allUnitKeys,
  buildLearningUnits,
  buildPracticeUnits,
  isTopicPage,
  pageForLevel,
  parseUnitFragment,
  unitFragment,
  type LearningPage,
  type TopicPage as CurriculumPage,
} from '../curriculum/topic'
import { getTopic } from '../curriculum/registry'
import {
  countUnitsDone,
  curriculumUnitId,
  primerUnitId,
  setUnitDone,
  useQuizProgress,
} from '../progress'

interface SlugConfig {
  /** Short brand used in the H1 and completion line (`Primer`, `RAII`). */
  brand: string
  /** Accessible name of the five-page nav, preserved per topic. */
  pagesLabel: string
  /** H1 id, preserved per topic for stable anchors. */
  headingId: string
  meta: Record<CurriculumPage, { heading: string; intro: string }>
  legacyHashes: Record<string, CurriculumPage>
}

const READING_PRIMER_CONFIG: SlugConfig = {
  brand: 'Primer',
  pagesLabel: 'Primer pages',
  headingId: 'primer-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Read shapes without fear',
      intro: 'Meet functions, types, braces, const, and references. Find main, tell boxes from locked boxes from nicknames, and read any snippet top to bottom.',
    },
    l2: {
      heading: 'L2 — Trace tiny snippets',
      intro: 'Follow values through {} init, const, reference aliasing, strings and booleans, and stacked function calls. Predict first, then check.',
    },
    l3: {
      heading: 'L3 — Diagnose beginner breaks',
      intro: 'Spot the breaks beginners hit: narrowing refusals, uninitialized reads, const reassignment, scope errors, and birth-versus-assignment slips.',
    },
    l4: {
      heading: 'L4 — Reason and defend',
      intro: 'Lock set-once values, pick brace, paren, or equals births on purpose, defend plain-value designs, and explain a whole program end to end.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Nothing runs in this page — compile locally.',
    },
  },
  legacyHashes: {
    '#reading-primer-L1': 'l1',
    '#reading-primer-L2': 'l2',
    '#reading-primer-L3': 'l3',
    '#reading-primer-L4': 'l4',
    '#reading-primer-practice': 'practice',
  },
}

const RAII_CONFIG: SlugConfig = {
  brand: 'RAII',
  pagesLabel: 'RAII pages',
  headingId: 'raii-page-heading',
  meta: {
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
  },
  legacyHashes: {
    '#raii-L1': 'l1',
    '#raii-L2': 'l2',
    '#raii-L3': 'l3',
    '#raii-L4': 'l4',
    '#raii-practice': 'practice',
  },
}

function configForSlug(slug: string): SlugConfig {
  return slug === 'reading-primer' ? READING_PRIMER_CONFIG : RAII_CONFIG
}

/** Stable progress key for a unit. Namespaces are per-topic and never renamed
 *  so checkmarks saved by the legacy screens keep counting here. */
function unitIdFor(slug: string, page: string, unit: string): string {
  return slug === 'reading-primer' ? primerUnitId(page, unit) : curriculumUnitId(page, unit)
}

const PAGE_ORDER: readonly CurriculumPage[] = TOPIC_PAGES

/** Primer practice download + exercise card, mirroring the RAII practice
 *  components against the primer registry. */
function PrimerDownloadButton(): ReactElement {
  const [downloadError, setDownloadError] = useState<string | null>(null)

  function download(): void {
    try {
      const archive = createPracticeArchive(primerFiles)
      const url = URL.createObjectURL(new Blob([new Uint8Array(archive)], { type: 'application/x-tar' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'primer-practice.tar'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
      setDownloadError(null)
    } catch {
      setDownloadError('The download could not start. The practice files are also in practice/primer in the repository.')
    }
  }

  return (
    <div>
      <button type="button" onClick={download} className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-accent px-4 py-2 font-semibold text-accent">Download all practice files (.tar)</button>
      {downloadError !== null && <p role="alert" className="mt-2 text-danger">{downloadError}</p>}
    </div>
  )
}

function PrimerExerciseCard({ directory }: { directory: string }): ReactElement | null {
  const exercise = primerExercises.find((e) => e.directory === directory)
  if (exercise === undefined) return null
  const source = primerFiles.find((file) => file.path === `practice/primer/${exercise.directory}/solution.cpp`)
  return (
    <section aria-labelledby={`practice-${exercise.directory}`} className="mt-8 border-b border-line pb-8">
      <h3 id={`practice-${exercise.directory}`} className="text-xl font-semibold">{exercise.title}</h3>
      <p className="mt-1 text-sm text-mid">After {exercise.level}</p>
      <p className="mt-3 max-w-[var(--measure)]">{exercise.objective}</p>
      <div className="mt-4">
        <CodeBlock caption={`Terminal · ${exercise.title}`} code={`c++ -std=c++20 -Wall -Wextra -Wpedantic \\\n  practice/primer/${exercise.directory}/starter.cpp \\\n  -o /tmp/primer-${exercise.directory}\n/tmp/primer-${exercise.directory}`} />
      </div>
      <p className="mt-3 max-w-[var(--measure)] text-sm text-mid">Read <code className="break-all">practice/primer/{exercise.directory}/README.md</code> for the task and expected output. To compare the reference, replace <code>starter.cpp</code> with <code>solution.cpp</code> in the command.</p>
      <details className="mt-3">
        <summary className="min-h-[44px] cursor-pointer py-3">Hint for {exercise.title.toLowerCase()}</summary>
        <p className="max-w-[var(--measure)] text-mid">{exercise.hint}</p>
      </details>
      <details>
        <summary className="min-h-[44px] cursor-pointer py-3">Solution and self-check: {exercise.title.toLowerCase()}</summary>
        <p className="mb-4 max-w-[var(--measure)]">{exercise.rubric}</p>
        {source !== undefined && <CodeBlock code={source.content} caption={`${exercise.directory}/solution.cpp · self-contained, no extra headers`} />}
      </details>
    </section>
  )
}

function PrimerSetupDetails(): ReactElement {
  return (
    <details className="mt-4 border-b border-line pb-4">
      <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">Set up and run locally</summary>
      <p className="my-3 max-w-[var(--measure)]">If you already have the repository, run commands from its root. Otherwise, extract the download into a new folder and run commands there. Every exercise file is self-contained: no shared headers, no extra setup.</p>
      <CodeBlock caption="Terminal · extract the download" code={'mkdir primer-work\ncd primer-work\ntar -xf ../primer-practice.tar'} />
      <p className="my-3 max-w-[var(--measure)]">Confirm your compiler with <code>c++ --version</code>. If it is missing, install your platform’s C++ toolchain: the Xcode command-line tools on macOS, <code>build-essential</code> (or your distro’s equivalent) on Linux, or g++ inside WSL on Windows. Each exercise README describes expected failures and the precise checks.</p>
      <p className="mt-3 max-w-[var(--measure)]">From the repository, <code>npm run verify:primer</code> verifies reference solutions, expected starter failures, and rejected wrong fixes. This command does not grade your edited starter; compile and run that file with the command under its exercise.</p>
    </details>
  )
}

function sectionForPage(lesson: ViewLesson, page: LearningPage): LessonSection | undefined {
  return lesson.sections.find((section) => pageForLevel(section.level) === page)
}

function PageNav({ slug, counts, totals }: { slug: string; counts: Record<CurriculumPage, number>; totals: Record<CurriculumPage, number> }): React.JSX.Element {
  const config = configForSlug(slug)
  return (
    <nav aria-label={config.pagesLabel} className="mt-5 border-y border-line py-3">
      <ul className="flex flex-wrap gap-x-6 gap-y-1">
        {PAGE_ORDER.map((page) => (
          <li key={page}>
            <Link
              to={`/t/${slug}/${page}`}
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
  slug,
  page,
  units,
  doneIds,
  selectedId,
}: {
  slug: string
  page: CurriculumPage
  units: Array<{ id: string; title: string }>
  doneIds: ReadonlySet<string>
  selectedId: string | null
}): React.JSX.Element {
  const navigate = useNavigate()
  return (
    <nav aria-label="Units on this page" className="mt-5">
      <ol className="flex flex-wrap gap-2">
        {units.map((unit, i) => {
          const done = doneIds.has(unitIdFor(slug, page, unit.id))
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
  slug,
  lesson,
  page,
  index,
  unitId,
}: {
  slug: string
  lesson: ViewLesson
  page: LearningPage
  index: number
  unitId: string
}): React.JSX.Element | null {
  const section = sectionForPage(lesson, page)
  const proseBlocks = section?.blocks?.filter((b) => b.kind === 'prose') ?? []
  const prose = proseBlocks[index]
  const quiz = section?.quizzes[index]
  const key = unitIdFor(slug, page, unitId)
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
  slug,
  exerciseId,
}: {
  slug: string
  exerciseId: string
}): React.JSX.Element | null {
  useQuizProgress()
  const key = unitIdFor(slug, 'practice', exerciseId)
  if (slug === 'reading-primer') {
    const exercise = primerExercises.find((e) => e.directory === exerciseId)
    if (exercise === undefined) return null
    return (
      <div className="mt-8">
        <PrimerExerciseCard directory={exercise.directory} />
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
  const exercise = raiiExercises.find((e) => e.directory === exerciseId)
  if (exercise === undefined) return null
  return (
    <div className="mt-8">
      <RaiiExerciseCard directory={exercise.directory} />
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

function ContinueNav({ slug }: { slug: string }): React.JSX.Element {
  return (
    <nav aria-label="Continue learning" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">
      {slug === 'reading-primer' ? (
        <>
          <span />
          <Link to="/t/oop-thinking" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Next: Thinking in objects →</Link>
        </>
      ) : (
        <>
          <Link to="/t/constructors" className="inline-flex min-h-[44px] items-center underline underline-offset-4">← Constructors</Link>
          <Link to="/t/copy-move" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Next: copy and move →</Link>
        </>
      )}
    </nav>
  )
}

export default function TopicCurriculum({ slug }: { slug: string }): React.JSX.Element {
  const { page: pageParam } = useParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)
  useQuizProgress()

  if (getTopic(slug) === undefined) {
    return <TopicPage />
  }
  const config = configForSlug(slug)

  if (pageParam === undefined || !isTopicPage(pageParam)) {
    return <Navigate to={`/t/${slug}/l1`} replace />
  }
  const page: CurriculumPage = pageParam

  const lesson = getLesson(slug)
  const learning = lesson !== undefined ? buildLearningUnits(lesson).learning : []
  const practice = buildPracticeUnits(slug === 'reading-primer' ? primerExercises : raiiExercises).units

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
  const allIds = allKeys.map((k) => unitIdFor(slug, k.page, k.id))
  const totalDone = countUnitsDone(allIds)
  const totalPercent = allIds.length === 0 ? 0 : Math.floor(100 * totalDone / allIds.length)

  const totals = {} as Record<CurriculumPage, number>
  const counts = {} as Record<CurriculumPage, number>
  for (const p of PAGE_ORDER) {
    const ids = allKeys.filter((k) => k.page === p).map((k) => unitIdFor(slug, k.page, k.id))
    totals[p] = ids.length
    counts[p] = countUnitsDone(ids)
  }
  const doneIds = new Set(
    pageUnits.filter((u) => countUnitsDone([unitIdFor(slug, page, u.id)]) > 0).map((u) => unitIdFor(slug, page, u.id)),
  )
  const pageDone = counts[page] ?? 0
  const pageLabel = page === 'practice' ? 'Practice' : page.toUpperCase()

  const prev = currentIndex > 0 ? pageUnits[currentIndex - 1] : null
  const next = currentIndex >= 0 && currentIndex < pageUnits.length - 1 ? pageUnits[currentIndex + 1] : null

  return (
    <article aria-labelledby={config.headingId}>
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center text-mid underline-offset-4 hover:underline"
      >
        &larr; All topics
      </Link>
      <h1 id={config.headingId} className="mt-2 text-3xl font-bold tracking-tight">
        {config.brand} · {config.meta[page].heading}
      </h1>
      <p className="mt-3 max-w-[var(--measure)] text-mid">{config.meta[page].intro}</p>
      <p className="mt-3 text-sm font-semibold" role="status">
        {totalPercent}% complete across {config.brand} · {pageLabel}: {pageDone}/{totals[page]} units complete
      </p>
      <PageNav slug={slug} counts={counts} totals={totals} />
      {page === 'practice' && (
        <>
          {slug === 'reading-primer' ? <PrimerSetupDetails /> : <RaiiSetupDetails />}
          <div className="mt-2">{slug === 'reading-primer' ? <PrimerDownloadButton /> : <RaiiDownloadButton />}</div>
        </>
      )}
      {current === null ? (
        <p className="mt-8 rounded-[var(--radius)] border border-line bg-raised p-6 text-mid">
          Curriculum units for this page have not landed yet. The framework is ready; content fills it in next.
        </p>
      ) : (
        <>
          <UnitNavigator slug={slug} page={page} units={pageUnits} doneIds={doneIds} selectedId={current.id} />
          <h2 ref={headingRef} tabIndex={-1} className="mt-8 text-2xl font-bold tracking-tight outline-none">
            Unit {currentIndex + 1}: {current.title}
          </h2>
          {page === 'practice' ? (
            <PracticeUnitView slug={slug} exerciseId={current.id} />
          ) : lesson !== undefined ? (
            <LearningUnitView slug={slug} lesson={lesson} page={page} index={currentIndex} unitId={current.id} />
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
      <ContinueNav slug={slug} />
    </article>
  )
}

/** Hash-preserving redirect for a known registry slug: legacy section anchors
 *  (`#raii-L2`) map to their page, stable `#<page>-<unit>` fragments keep
 *  their page, everything else lands on `l1`. */
export function LegacyTopicRedirect({ slug }: { slug: string }): React.JSX.Element {
  const { hash } = useLocation()
  const parsed = parseUnitFragment(hash)
  if (parsed !== null) {
    return <Navigate to={`/t/${slug}/${parsed.page}${hash}`} replace />
  }
  const page = configForSlug(slug).legacyHashes[hash] ?? 'l1'
  return <Navigate to={`/t/${slug}/${page}`} replace />
}

/** Route element for `/t/:slug`: registry topics redirect to their first
 *  page (hash-preserving); every other slug keeps the legacy topic screen. */
export function TopicRedirect(): React.JSX.Element {
  const { slug } = useParams()
  if (slug === undefined || getTopic(slug) === undefined) {
    return <TopicPage />
  }
  return <LegacyTopicRedirect slug={slug} />
}

/** Route element for `/t/:slug/:page`: registry topics render the shared
 *  screen; unknown slugs keep the existing not-found placeholder. */
export function TopicCurriculumPage(): React.JSX.Element {
  const { slug } = useParams()
  if (slug === undefined || getTopic(slug) === undefined) {
    return <TopicPage />
  }
  return <TopicCurriculum slug={slug} />
}
