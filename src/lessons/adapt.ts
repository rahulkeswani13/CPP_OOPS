// Adapter: parser AST (src/lessons/types.ts, validator-enforced) ->
// view AST (src/components/types.ts, what Topic + quiz components render).
//
// Single direction, no variants: parser remains the source of truth for
// content; components/types remains the source of truth for rendering.

import type {
  Lesson as ParserLesson,
  CodeorderQuiz,
  FillblankQuiz,
  MatchingQuiz,
  OptionQuiz,
  OrderingQuiz,
} from './types';
import type {
  Lesson as ViewLesson,
  LessonSection as ViewSection,
  Quiz as ViewQuiz,
} from '../components/types';

const LEVEL_HEADINGS: Record<number, string> = {
  1: 'What and why',
  2: 'How it reads in C++',
  3: 'What breaks',
  4: 'Senior depth',
};

export interface AdaptedCodeBlock {
  /** Number of body paragraphs that precede this code block. */
  after: number;
  code: string;
}

/** Split prose body into paragraphs, lifting ```cpp fences out as code blocks. */
export function splitBody(
  title: string,
  body: string,
): { paragraphs: string[]; codeBlocks: AdaptedCodeBlock[] } {
  const paragraphs: string[] = [`**${title}**`];
  const codeBlocks: AdaptedCodeBlock[] = [];
  const lines = body.split('\n');
  let para: string[] = [];
  let code: string[] | null = null;

  function flushPara(): void {
    const text = para.join('\n').trim();
    if (text.length > 0) paragraphs.push(text);
    para = [];
  }

  for (const line of lines) {
    if (code !== null) {
      if (line.trim().startsWith('```')) {
        codeBlocks.push({ after: paragraphs.length, code: code.join('\n') });
        code = null;
      } else {
        code.push(line);
      }
      continue;
    }
    if (/^```\w*\s*$/.test(line.trim())) {
      flushPara();
      code = [];
      continue;
    }
    if (line.trim() === '') {
      flushPara();
      continue;
    }
    para.push(line);
  }
  flushPara();
  // Unclosed fence: treat collected lines as a paragraph, not code.
  if (code !== null) {
    paragraphs.push(code.join('\n'));
  }
  return { paragraphs, codeBlocks };
}

function adaptOptionQuiz(quiz: OptionQuiz): ViewQuiz {
  const options = quiz.options.map((o) => o.text);
  const correct = quiz.options
    .map((o, i) => (o.correct ? i : -1))
    .filter((i) => i >= 0);
  const code = quiz.code ?? undefined;
  if (quiz.format === 'scenario') {
    return {
      format: 'scenario',
      prompt: quiz.prompt,
      explanation: quiz.explanation,
      options,
      answerIndexes: correct,
      code,
    };
  }
  return {
    format: quiz.format,
    prompt: quiz.prompt,
    explanation: quiz.explanation,
    options,
    answerIndex: correct[0] ?? 0,
    code,
  };
}

export function adaptLesson(lesson: ParserLesson): ViewLesson {
  const sections: ViewSection[] = lesson.levels.map((level) => {
    const paragraphs: string[] = [];
    const codeBlocks: AdaptedCodeBlock[] = [];
    for (const section of level.sections) {
      const split = splitBody(section.title, section.body);
      const base = paragraphs.length;
      paragraphs.push(...split.paragraphs);
      for (const cb of split.codeBlocks) {
        codeBlocks.push({ after: base + cb.after, code: cb.code });
      }
    }
    const seen = new Set<string>();
    const sources = level.sections
      .flatMap((s) => s.sources)
      .filter((s) => {
        if (seen.has(s.url)) return false;
        seen.add(s.url);
        return true;
      })
      .map((s) => ({ title: s.label, url: s.url }));
    return {
      level: `L${level.level}` as ViewSection['level'],
      heading: LEVEL_HEADINGS[level.level] ?? `L${level.level}`,
      body: paragraphs,
      quizzes: level.quizzes.map((quiz): ViewQuiz => {
        if (quiz.format === 'matching') {
          const m = quiz as MatchingQuiz;
          return {
            format: 'matching',
            prompt: quiz.prompt,
            explanation: quiz.explanation ?? '',
            pairs: m.pairs.map((p) => ({ left: p.term, right: p.definition })),
          };
        }
        if (quiz.format === 'ordering') {
          const o = quiz as OrderingQuiz;
          return {
            format: 'ordering',
            prompt: quiz.prompt,
            explanation: quiz.explanation ?? '',
            steps: o.steps,
          };
        }
        if (quiz.format === 'codeorder') {
          const c = quiz as CodeorderQuiz;
          return {
            format: 'codeorder',
            prompt: quiz.prompt,
            explanation: quiz.explanation ?? '',
            steps: c.steps,
          };
        }
        if (quiz.format === 'fillblank') {
          const f = quiz as FillblankQuiz;
          return {
            format: 'fillblank',
            prompt: quiz.prompt,
            explanation: f.explanation,
            answer: f.answer,
            code: f.code ?? undefined,
          };
        }
        return adaptOptionQuiz(quiz as OptionQuiz);
      }),
      sources,
      codeBlocks,
    };
  });
  // IDs are assigned after conversion so every quiz format shares the same identity.
  sections.forEach((section, levelIndex) => {
    const source = lesson.levels[levelIndex];
    section.quizzes.forEach((quiz, index) => { quiz.id = source.quizzes[index].id; });
    if (lesson.frontmatter.layout === 'interleaved') {
      let quizIndex = 0;
      section.blocks = source.blocks.map((block) => {
        if (block.kind === 'quiz') {
          const index = quizIndex++;
          return { kind: 'quiz', quiz: section.quizzes[index], index };
        }
        const split = splitBody(block.section.title, block.section.body);
        // The title is rendered as a real heading, not a bold paragraph.
        return {
          kind: 'prose', heading: block.section.title,
          body: split.paragraphs.slice(1),
          codeBlocks: split.codeBlocks.map((cb) => ({ ...cb, after: cb.after - 1 })),
          sources: block.section.sources.map((s) => ({ title: s.label, url: s.url })),
        };
      });
    }
  });
  return {
    progressKey: lesson.frontmatter.revision === undefined ? undefined : `${lesson.frontmatter.id}@${lesson.frontmatter.revision}`,
    objectives: lesson.frontmatter.objectives,
    slug: lesson.frontmatter.id,
    title: lesson.frontmatter.title,
    sections,
  };
}
