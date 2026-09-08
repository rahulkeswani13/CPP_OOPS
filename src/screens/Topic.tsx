import { useState } from 'react';
import type { ReactNode } from 'react';
import CodeBlock from '../components/CodeBlock';
import { Link, useParams } from 'react-router-dom';
import RaiiPractice from '../components/RaiiPractice';
import QuizBugspot from '../components/QuizBugspot';
import QuizCodeorder from '../components/QuizCodeorder';
import QuizFillblank from '../components/QuizFillblank';
import QuizMatching from '../components/QuizMatching';
import QuizMcq from '../components/QuizMcq';
import QuizOrdering from '../components/QuizOrdering';
import QuizPredict from '../components/QuizPredict';
import QuizScenario from '../components/QuizScenario';
import type {
  Lesson,
  LessonSection,
  Quiz,
  QuizChoice,
  QuizCodeorder as QuizCodeorderData,
  QuizFillblank as QuizFillblankData,
  QuizMatching as QuizMatchingData,
  QuizOrdering as QuizOrderingData,
  QuizScenario as QuizScenarioData,
} from '../components/types';
import { countQuizAnswered, isDone, setDone, useQuizProgress } from '../progress';

function QuizRenderer({ quiz, quizId }: { quiz: Quiz; quizId?: string }) {
  const format = quiz.format.toLowerCase().replace(/[-_\s]/g, '');
  if (format === 'fillblank' || format === 'fillintheblank') {
    return <QuizFillblank quiz={quiz as QuizFillblankData} quizId={quizId} />;
  }
  if (format === 'codeorder' || format === 'codeordering') {
    return <QuizCodeorder quiz={quiz as QuizCodeorderData} quizId={quizId} />;
  }
  if (format === 'matching' || format === 'match') {
    return <QuizMatching quiz={quiz as QuizMatchingData} quizId={quizId} />;
  }
  if (format === 'ordering' || format === 'order' || format === 'sequence') {
    return <QuizOrdering quiz={quiz as QuizOrderingData} quizId={quizId} />;
  }
  if (format === 'scenario') {
    return <QuizScenario quiz={quiz as QuizScenarioData} quizId={quizId} />;
  }
  if (format.startsWith('predict')) {
    return <QuizPredict quiz={quiz as QuizChoice} quizId={quizId} />;
  }
  if (format.startsWith('bug')) {
    return <QuizBugspot quiz={quiz as QuizChoice} quizId={quizId} />;
  }
  return <QuizMcq quiz={quiz as QuizChoice} quizId={quizId} />;
}

/** Per-level progress bar: answered quiz count `n/total`, updating live. */
function LevelProgress({ ids, total }: { ids: readonly string[]; total: number }) {
  useQuizProgress();
  const answered = countQuizAnswered(ids);
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
  return (
    <div className="mt-2 flex items-center gap-3" aria-label={`Level progress: ${answered} of ${total} questions attempted`}>
      <div
        role="progressbar"
        aria-valuenow={answered}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label="Questions attempted"
        className="h-2 flex-1 overflow-hidden rounded-full bg-raised"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-mid" aria-hidden="true">
        {answered}/{total} attempted
      </span>
    </div>
  );
}

/** Minimal inline formatting for lesson prose: **bold** and `code`. */
function renderInline(text: string, key: string): ReactNode {
  const parts = text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter((p) => p.length > 0);
  if (parts.length === 1 && parts[0] === text) return text;
  return parts.map((p, i) => {
    const k = `${key}-${i}`;
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) {
      return <strong key={k}>{p.slice(2, -2)}</strong>;
    }
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) {
      return (
        <code
          key={k}
          className="rounded bg-base px-1 py-0.5 font-mono text-[0.9em]"
        >
          {p.slice(1, -1)}
        </code>
      );
    }
    return <span key={k}>{p}</span>;
  });
}

/** Body paragraphs interleaved with lifted-out CodeBlocks. */
function renderBody(section: Pick<LessonSection, 'body' | 'codeBlocks'>, keyPrefix: string): ReactNode {
  const blocks = [...(section.codeBlocks ?? [])].sort((a, b) => a.after - b.after);
  const nodes: ReactNode[] = [];
  let bi = 0;
  blocks.forEach((cb, ci) => {
    const end = Math.max(0, Math.min(cb.after, section.body.length));
    while (bi < end) {
      nodes.push(
        <p key={`${keyPrefix}-p${bi}`} className="mt-3 max-w-[var(--measure)]">
          {renderInline(section.body[bi], `${keyPrefix}-p${bi}`)}
        </p>,
      );
      bi++;
    }
    nodes.push(
      <div key={`${keyPrefix}-c${ci}`} className="mt-4">
        <CodeBlock code={cb.code} />
      </div>,
    );
  });
  while (bi < section.body.length) {
    nodes.push(
      <p key={`${keyPrefix}-p${bi}`} className="mt-3 max-w-[var(--measure)]">
        {renderInline(section.body[bi], `${keyPrefix}-p${bi}`)}
      </p>,
    );
    bi++;
  }
  return nodes;
}

function SectionBlock({
  lessonSlug,
  section,
  quizTotal,
  quizIndexBase,
  progressKey,
}: {
  lessonSlug: string;
  progressKey?: string;
  section: LessonSection;
  /** Actual quiz count for the level header. */
  quizTotal: number;
  /** Starting quiz index for `${slug}#L${n}#${i}` ids in this level. */
  quizIndexBase: number;
}) {
  const id = `${progressKey ?? lessonSlug}#${section.level}`;
  const anchor = `${lessonSlug}-${section.level}`;
  const [done, setDoneState] = useState<boolean>(() => isDone(id));
  const quizIds = section.quizzes.map((_, i) => `${id}#${section.quizzes[i].id ?? quizIndexBase + i}`);

  function toggle(): void {
    const next = !done;
    setDoneState(next);
    setDone(id, next);
  }

  return (
    <section id={anchor} aria-labelledby={`${id}-heading`} className="mt-10 scroll-mt-6">
      <div className="flex items-center gap-3">
        <span
          aria-label={`Level ${section.level}`}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius)] border border-line bg-raised px-2 text-sm font-bold"
        >
          {section.level}
        </span>
        <h2
          id={`${id}-heading`}
          className="text-2xl font-bold tracking-tight"
        >
          {section.heading}
        </h2>
      </div>
      {quizTotal > 0 && <LevelProgress ids={quizIds} total={quizTotal} />}
      {section.blocks !== undefined ? section.blocks.map((block, i) => (
        block.kind === 'prose' ? (
          <div key={`${id}-prose-${i}`} className="mt-8">
            <h3 className="text-xl font-semibold">{block.heading}</h3>
            {renderBody(block, `${id}-block-${i}`)}
            <ul aria-label={`Sources for ${block.heading}`} className="mt-3 flex flex-wrap gap-x-5 text-sm text-mid">
              {block.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-hi">{source.title}</a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div key={block.quiz.id ?? `${id}-quiz-${i}`} className="mt-5">
            <QuizRenderer quiz={block.quiz} quizId={quizIds[block.index]} />
          </div>
        )
      )) : <>
      {renderBody(section, id)}
      {section.quizzes.map((quiz, i) => (
        <div key={`${quiz.format}-${i}`} className="mt-4">
          <QuizRenderer quiz={quiz} quizId={quizIds[i]} />
        </div>
      ))}
      <div className="mt-4 rounded-[var(--radius)] border border-line bg-raised p-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-mid">
          Sources
        </h3>
        <ul className="mt-1 grid gap-1">
          {section.sources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center text-mid underline underline-offset-4 hover:text-hi"
              >
                {source.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
      </>}
      {lessonSlug === 'raii' && <a href="#raii-practice" className="mt-4 inline-flex min-h-[44px] items-center text-accent underline underline-offset-4">Put {section.level} into practice ↓</a>}
      <label className="mt-3 flex min-h-[44px] w-fit cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={done}
          onChange={toggle}
          className="h-5 w-5 accent-[var(--accent)]"
        />
        <span>Mark {section.level} complete</span>
      </label>
    </section>
  );
}

export default function Topic({ lesson }: { lesson?: Lesson }) {
  const { slug } = useParams();
  const activeSlug = lesson?.slug ?? slug ?? 'Topic';

  if (lesson === undefined) {
    return (
      <article aria-labelledby="topic-heading">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center text-mid underline-offset-4 hover:underline"
        >
          &larr; All topics
        </Link>
        <h1 id="topic-heading" className="mt-2 text-3xl font-bold tracking-tight">
          {activeSlug}
        </h1>
        <p className="mt-3 max-w-[var(--measure)] text-mid">
          Lesson content for this topic has not landed yet. This placeholder
          screen holds the route so content agents can fill it in.
        </p>
      </article>
    );
  }

  return (
    <article aria-labelledby="topic-heading">
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center text-mid underline-offset-4 hover:underline"
      >
        &larr; All topics
      </Link>
      <h1 id="topic-heading" className="mt-2 text-3xl font-bold tracking-tight">
        {lesson.title}
      </h1>
      {lesson.slug === 'raii' && <>
        <p className="mt-3 max-w-[var(--measure)] text-mid">Learn to own a resource, implement cleanup, and reason about failure. Read the lesson, then compile the C++20 practice locally.</p>
        <p className="mt-3 text-sm text-mid">Before you start: <Link to="/t/reading-primer" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Reading C++</Link> · <Link to="/t/constructors" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Constructors</Link></p>
        <nav aria-label="RAII lesson contents" className="mt-5 border-y border-line py-3">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {lesson.sections.map((section) => <li key={section.level}><a href={`#raii-${section.level}`} className="inline-flex min-h-[44px] items-center underline underline-offset-4">{section.level} · {section.heading}</a></li>)}
            <li><a href="#raii-practice" className="inline-flex min-h-[44px] items-center font-semibold text-accent underline underline-offset-4">C++ practice</a></li>
          </ul>
        </nav>
        <p className="mt-4 max-w-[var(--measure)] text-sm text-mid">Attempted counts include wrong answers. Completion is your own checkmark, not a mastery score. This rewritten lesson starts fresh; older RAII checkmarks stay stored but do not apply to these exercises.</p>
      </>}
      {lesson.sections.map((section) => (
        <SectionBlock
          key={`${lesson.progressKey ?? lesson.slug}-${section.level}`}
          progressKey={lesson.progressKey}
          lessonSlug={lesson.slug}
          section={section}
          quizTotal={section.quizzes.length}
          quizIndexBase={0}
        />
      ))}
      {lesson.slug === 'raii' && <>
        <RaiiPractice />
        <nav aria-label="Continue learning" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">
          <Link to="/t/constructors" className="inline-flex min-h-[44px] items-center underline underline-offset-4">← Constructors</Link>
          <Link to="/t/copy-move" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Next: copy and move →</Link>
        </nav>
      </>}
    </article>
  );
}
