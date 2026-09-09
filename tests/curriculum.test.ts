// Framework tests for the RAII five-page curriculum: unit representation,
// policy validation, copy caps, and correct-only progress. All fixtures are
// synthetic so these tests never depend on lesson prose.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adaptLesson } from '../src/lessons/adapt';
import { parseLesson } from '../src/lessons/parse';
import {
  allUnitKeys,
  buildLearningUnits,
  buildPracticeUnits,
  isRaiiPage,
  parseUnitFragment,
  unitFragment,
  type LearningUnit,
} from '../src/curriculum/raii';
import { validateRaiiCurriculum } from '../src/curriculum/validate';

let storage: Map<string, string>;
beforeEach(() => {
  vi.resetModules();
  storage = new Map();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string): string | null => storage.get(key) ?? null,
      setItem: (key: string, value: string): void => { storage.set(key, value); },
    },
    addEventListener: vi.fn(),
  });
});
afterEach(() => vi.unstubAllGlobals());

function sectionBlock(title: string, n: number): string {
  const slug = `${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${n}`;
  return `### section: ${title} ${n}\n\nConcept ${n} with a short example.\n\n**Sources:** [a](https://example.org/${slug}-a) · [b](https://example.org/${slug}-b)\n`;
}

function quizBlock(id: string, n: number): string {
  return `### quiz:ordering: Order unit ${n}\n@id: ${id}\n1. First\n2. Second\n3. Third\n> Explanation for unit ${n}.\n`;
}

/** A lesson with `perLevel` 1:1 section+quiz units on every level. */
function lessonWith(perLevel: number, prefix: string): string {
  const head = `---\nid: raii\ntitle: RAII\norder: 4\nrevision: curriculum-v3\nlayout: interleaved\nquiz_policy: objective-coverage\ncaps: extended\nobjectives:\n  - Learn ownership\n---\n`;
  let body = '';
  for (const level of [1, 2, 3, 4]) {
    body += `\n## L${level}\n\n`;
    for (let i = 1; i <= perLevel; i++) {
      body += `${sectionBlock(`Concept L${level}`, i)}\n${quizBlock(`${prefix}-l${level}-u${i}`, i)}\n`;
    }
  }
  return head + body;
}

describe('unit fragments', () => {
  it('round-trips every page and rejects foreign hashes', () => {
    expect(parseUnitFragment(`#${unitFragment('l2', 'acquire-or-fail')}`)).toEqual({ page: 'l2', id: 'acquire-or-fail' });
    expect(parseUnitFragment(`#${unitFragment('practice', 'guard-basics')}`)).toEqual({ page: 'practice', id: 'guard-basics' });
    expect(parseUnitFragment('#raii-L2')).toBeNull();
    expect(parseUnitFragment('#topic-heading')).toBeNull();
    expect(parseUnitFragment('#l1-')).toBeNull();
  });

  it('recognizes exactly the five curriculum pages', () => {
    expect(['l1', 'l2', 'l3', 'l4', 'practice'].every(isRaiiPage)).toBe(true);
    expect(isRaiiPage('l5')).toBe(false);
  });
});

describe('buildLearningUnits', () => {
  it('pairs ten sections with ten quizzes per page', () => {
    const { learning, issues } = buildLearningUnits(adaptLesson(parseLesson(lessonWith(10, 'ok'))));
    expect(issues).toEqual([]);
    expect(learning).toHaveLength(40);
    for (const page of ['l1', 'l2', 'l3', 'l4'] as const) {
      const units = learning.filter((u) => u.page === page);
      expect(units.map((u) => u.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(units[0]?.title).toContain('Concept');
    }
  });

  it.each([1, 4, 11, 15])('keeps all units on a %i-unit page', (count) => {
    const { learning, issues } = buildLearningUnits(adaptLesson(parseLesson(lessonWith(count, 'flexible'))));
    expect(issues).toEqual([]);
    expect(learning).toHaveLength(count * 4);
    expect(learning.at(-1)?.id).toBe(`flexible-l4-u${count}`);
  });

  it('preserves uneven page sizes and their stable ordering', () => {
    const view = adaptLesson(parseLesson(lessonWith(12, 'uneven')));
    const sizes = [1, 3, 11, 12];
    view.sections.forEach((section, i) => {
      const count = sizes[i] ?? 0;
      section.quizzes = section.quizzes.slice(0, count);
      section.blocks = section.blocks?.slice(0, count * 2);
    });
    const { learning, issues } = buildLearningUnits(view);
    expect(issues).toEqual([]);
    expect(['l1', 'l2', 'l3', 'l4'].map((page) => learning.filter((unit) => unit.page === page).length)).toEqual(sizes);
    expect(learning.at(-1)?.id).toBe('uneven-l4-u12');
  });

  it('rejects broken prose/quiz pairing', () => {
    const raw = lessonWith(2, 'pair').replace(sectionBlock('Concept L1', 1), '');
    expect(buildLearningUnits(adaptLesson(parseLesson(raw))).issues.some((issue) => issue.includes('1:1'))).toBe(true);
  });

  it('rejects a missing level', () => {
    const view = adaptLesson(parseLesson(lessonWith(2, 'missing')));
    view.sections = view.sections.filter((section) => section.level !== 'L4');
    expect(buildLearningUnits(view).issues).toContain('page l4 has no learning units');
  });

  it('surfaces duplicate stable ids as quiz-id errors', () => {
    const raw = lessonWith(2, 'dup').replaceAll('dup-l1-u2', 'dup-l1-u1');
    const dirs = Array.from({ length: 10 }, (_, i) => `ex-${i}`);
    const files = Object.fromEntries(
      dirs.map((d) => [d, ['starter.cpp', 'solution.cpp', 'README.md', 'wrong-x.cpp']]),
    );
    const issues = validateRaiiCurriculum({ raw, exerciseDirs: dirs, exerciseFiles: files, registered: dirs });
    expect(issues.some((i) => i.rule === 'quiz-id' && i.message.includes('dup-l1-u1'))).toBe(true);
  });
});

describe('buildPracticeUnits', () => {
  const ten = Array.from({ length: 10 }, (_, i) => ({
    directory: `ex-${i}`, title: `Exercise ${i}`, level: 'L2', objective: 'o', hint: 'h', rubric: 'r',
  }));

  it('tracks one unit per exercise in registry order', () => {
    const { units, issues } = buildPracticeUnits(ten);
    expect(issues).toEqual([]);
    expect(units.map((u) => u.id)).toEqual(ten.map((e) => e.directory));
  });

  it('accepts variable practice counts but rejects empty practice', () => {
    expect(buildPracticeUnits(ten.slice(0, 3)).issues).toEqual([]);
    expect(buildPracticeUnits([]).issues).toHaveLength(1);
  });
});

describe('allUnitKeys', () => {
  it('orders forty learning units before ten practice units', () => {
    const learning: LearningUnit[] = [];
    for (const page of ['l1', 'l2', 'l3', 'l4'] as const) {
      for (let i = 0; i < 10; i++) learning.push({ page, index: i, id: `${page}-${i}`, title: `t` });
    }
    const { units: practice } = buildPracticeUnits(
      Array.from({ length: 10 }, (_, i) => ({ directory: `p${i}`, title: 't', level: 'L1', objective: 'o', hint: 'h', rubric: 'r' })),
    );
    const keys = allUnitKeys(learning, practice);
    expect(keys).toHaveLength(50);
    expect(keys.slice(0, 40).every((k) => k.page !== 'practice')).toBe(true);
    expect(keys.slice(40).every((k) => k.page === 'practice')).toBe(true);
  });
});

describe('validateRaiiCurriculum', () => {
  const goodFiles = (dirs: string[]): Record<string, string[]> => Object.fromEntries(
    dirs.map((d) => [d, ['starter.cpp', 'solution.cpp', 'README.md', 'wrong-manual.cpp']]),
  );

  it('passes a complete curriculum', () => {
    const dirs = Array.from({ length: 10 }, (_, i) => `ex-${i}`);
    expect(validateRaiiCurriculum({
      raw: lessonWith(11, 'good'), exerciseDirs: dirs, exerciseFiles: goodFiles(dirs), registered: dirs,
    })).toEqual([]);
  });

  it('fails missing files and unregistered exercises', () => {
    const dirs = ['a', 'b'];
    const issues = validateRaiiCurriculum({
      raw: lessonWith(4, 'bad'), exerciseDirs: dirs,
      exerciseFiles: { a: ['starter.cpp', 'solution.cpp', 'README.md'], b: [] },
      registered: ['a', 'ghost'],
    });
    const rules = issues.map((i) => i.rule);
    expect(rules).not.toContain('curriculum-units');
    expect(rules).toContain('curriculum-practice');
    expect(issues.some((i) => i.message.includes('practice/b needs') || i.message.includes('practice/b is missing'))).toBe(true);
    expect(issues.some((i) => i.message.includes('wrong-*.cpp'))).toBe(true);
    expect(issues.some((i) => i.message.includes('"ghost"'))).toBe(true);
  });

  it('accepts a one-line note where no wrong fix exists', () => {
    const dirs = Array.from({ length: 10 }, (_, i) => `ex-${i}`);
    const files = goodFiles(dirs);
    files['ex-0'] = ['starter.cpp', 'solution.cpp', 'README.md', 'wrong-fix-note.md'];
    expect(validateRaiiCurriculum({
      raw: lessonWith(10, 'note'), exerciseDirs: dirs, exerciseFiles: files, registered: dirs,
    })).toEqual([]);
  });
});

describe('extended copy caps', () => {
  const longPrompt = 'x'.repeat(300);
  const quizAt = (level: number): string => `---\nid: raii\ntitle: RAII\norder: 4\nrevision: curriculum-v3\nlayout: interleaved\nquiz_policy: objective-coverage\ncaps: extended\nobjectives:\n  - Learn\n---\n## L${level}\n### section: S\nText.\n**Sources:** [a](https://example.org/a) · [b](https://example.org/b)\n### quiz:ordering: ${longPrompt}\n@id: q1\n1. A\n2. B\n3. C\n> Short.\n`;

  it('doubles prompt caps on L3–L4 but not L1', async () => {
    const { validateLesson } = await import('../src/lessons/parse');
    expect(validateLesson(quizAt(3)).filter((i) => i.rule === 'quiz-prompt')).toEqual([]);
    expect(validateLesson(quizAt(1)).some((i) => i.rule === 'quiz-prompt')).toBe(true);
    expect(validateLesson(quizAt(3).replace('caps: extended\n', '')).some((i) => i.rule === 'quiz-prompt')).toBe(true);
  });
});

describe('correct-only progress', () => {
  it('pilots correct-only on raii and keeps attempt-based elsewhere', async () => {
    const progress = await import('../src/progress');
    expect(progress.policyForTopic('raii')).toBe('correct');
    expect(progress.policyForTopic('encapsulation')).toBe('attempt');
    expect(progress.RAII_CURRICULUM_NS).toBe('raii@curriculum-v3');
    const id = progress.curriculumUnitId('l1', 'owners-versus-borrowers');
    expect(progress.isUnitDone(id)).toBe(false);
    progress.setUnitDone(id, true);
    progress.setUnitDone(id, true);
    expect(progress.isUnitDone(id)).toBe(true);
    expect(progress.countUnitsDone([id, progress.curriculumUnitId('l1', 'other')])).toBe(1);
    expect(progress.isQuizAnswered(id)).toBe(false);
    const saved = JSON.parse(storage.get('oop-progress-v1') ?? '{}');
    expect(saved.version).toBe(1);
    expect(saved.done[id]).toBe(true);
  });

  it('lets practice confirmation be unchecked', async () => {
    const progress = await import('../src/progress');
    const id = progress.curriculumUnitId('practice', 'guard-basics');
    progress.setUnitDone(id, true);
    progress.setUnitDone(id, false);
    expect(progress.isUnitDone(id)).toBe(false);
  });
});
