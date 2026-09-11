import { readFileSync, mkdtempSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { parseLesson, validateLesson } from '../src/lessons/parse';
import { adaptLesson } from '../src/lessons/adapt';
import { createPracticeArchive } from '../src/practice/archive';

const raw = readFileSync('lessons/04-raii.md', 'utf8');

describe('revised RAII lesson contract', () => {
  it('publishes four levels with stable identities and complete bounded feedback', () => {
    expect(validateLesson(raw)).toEqual([]);
    const parsed = parseLesson(raw);
    expect(parsed.levels.map((level) => level.level)).toEqual([1, 2, 3, 4]);
    const ids = parsed.levels.flatMap((level) => level.quizzes.map((quiz) => quiz.id));
    expect(ids).toHaveLength(26);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    const lesson = adaptLesson(parsed);
    expect(lesson.progressKey).toBe('raii@curriculum-v3');
    for (const section of lesson.sections) {
      // Post-migration shape (lifetime/exception/unique rows homed to 06/10/11):
      // L1:7, L2:8, L3:3, L4:8 (moves + lock-scope rows stay).
      const expected = section.level === 'L1' ? 7 : section.level === 'L2' ? 8 : section.level === 'L3' ? 3 : 8;
      expect(section.quizzes).toHaveLength(expected);
      const cap = section.level === 'L1' || section.level === 'L2' ? 200 : 400;
      expect(section.quizzes.every((quiz) => quiz.explanation.length > 0 && [...quiz.explanation].length <= cap)).toBe(true);
    }
  });

  it('keeps prose, quizzes, and local sources in teaching order', () => {
    const first = adaptLesson(parseLesson(raw)).sections[0].blocks;
    expect(first?.slice(0, 4).map((block) => block.kind)).toEqual(['prose', 'quiz', 'prose', 'quiz']);
    if (first?.[0].kind !== 'prose' || first[2].kind !== 'prose') throw new Error('Missing prose');
    expect(first[0].heading).toBe('Resources beyond memory');
    expect(first[0].sources.some((source) => /cppreference|isocpp|open-std|herbsutter|modernescpp/.test(source.url))).toBe(true);
  });

  it('rejects missing, duplicate, and malformed IDs in a revised lesson', () => {
    expect(validateLesson(raw.replace('@id: l1-resources-beyond-memory', ''))).toEqual(expect.arrayContaining([expect.objectContaining({ rule: 'quiz-id', severity: 'error' })]));
    expect(validateLesson(raw.replace('@id: l1-manual-cleanup-failures', '@id: l1-resources-beyond-memory'))).toEqual(expect.arrayContaining([expect.objectContaining({ rule: 'quiz-id' })]));
    expect(validateLesson(raw.replace('@id: l1-resources-beyond-memory', '@id: ../bad'))).toEqual(expect.arrayContaining([expect.objectContaining({ rule: 'quiz-id' })]));
  });

  it('keeps identity when an earlier quiz is removed', () => {
    const modified = raw.replace(/### quiz:matching: Match each acquired resource[\s\S]*?(?=### section:)/, '');
    const before = adaptLesson(parseLesson(raw));
    const after = adaptLesson(parseLesson(modified));
    expect(after.sections[0].quizzes[0].id).toBe(before.sections[0].quizzes[1].id);
    expect(after.sections[0].quizzes[0].id).toBe('l1-manual-cleanup-failures');
    expect(after.progressKey).toBe(before.progressKey);
  });

  it('preserves legacy lesson rendering and positional progress contracts', () => {
    // Synthetic legacy-format lesson (pre-@id, positional progress): fixtures
    // belong to the tests — never point them at the archive folder or lesson prose.
    const legacy = `---
id: legacy-lesson
title: Legacy lesson
order: 1
objectives:
  - Show a pre-migration lesson still renders.
---

## L1

### section: Old shape

Prose without stable ids, the way lessons looked before the migration.

**Sources:** [Example](https://example.org/legacy) · [Second](https://example.org/second)

### quiz:mcq: A plain question

- [x] Synthetic fixture
- [ ] Archived prose

> Tests own their fixtures.
`;
    const lesson = adaptLesson(parseLesson(legacy));
    expect(lesson.progressKey).toBeUndefined();
    expect(lesson.sections[0].blocks).toBeUndefined();
    expect(lesson.sections[0].quizzes[0].id).toBeUndefined();
  });

  it('retains explanations for matching and ordering instead of discarding them', () => {
    const fixture = `---\nid: example\ntitle: Example\norder: 1\nrevision: v2\nlayout: interleaved\nquiz_policy: objective-coverage\nobjectives:\n  - Check feedback\n---\n## L1\n### section: Scope\nScope text.\n**Sources:** [a](https://example.org/a) [b](https://example.org/b)\n### quiz:matching: Match roles\n@id: roles\n- A => owns\n- B => borrows\n- C => releases\n> Ownership assigns cleanup.\n### quiz:ordering: Order steps\n@id: steps\n1. Acquire\n2. Use\n3. Release\n> Use follows acquisition.\n### quiz:codeorder: Order code\n@id: code\n1. int n = 0;\n2. ++n;\n3. return n;\n> Initialize before use.\n`;
    expect(adaptLesson(parseLesson(fixture)).sections[0].quizzes.map((quiz) => quiz.explanation)).toEqual(['Ownership assigns cleanup.', 'Use follows acquisition.', 'Initialize before use.']);
    expect(validateLesson(fixture.replace('> Ownership assigns cleanup.', ''))).toEqual(expect.arrayContaining([expect.objectContaining({ rule: 'quiz-explanation' })]));
  });
});

describe('practice archive', () => {
  it('extracts as a standard tar with exact paths and UTF-8 content', () => {
    const directory = mkdtempSync(join(tmpdir(), 'raii-archive-test-'));
    try {
      const files = [
        { path: 'practice/raii/support/checks.hpp', content: 'cleanup → checked\n' },
        { path: 'practice/raii/trace/starter.cpp', content: '#include "../support/checks.hpp"\n' },
      ];
      writeFileSync(join(directory, 'practice.tar'), createPracticeArchive(files));
      execFileSync('tar', ['-xf', 'practice.tar'], { cwd: directory });
      for (const file of files) expect(readFileSync(join(directory, file.path), 'utf8')).toBe(file.content);
      expect(readdirSync(join(directory, 'practice/raii')).sort()).toEqual(['support', 'trace']);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
  it('rejects unsafe archive names', () => {
    expect(() => createPracticeArchive([{ path: '../escape.cpp', content: '' }])).toThrow();
    expect(() => createPracticeArchive([{ path: '/absolute.cpp', content: '' }])).toThrow();
  });
});
