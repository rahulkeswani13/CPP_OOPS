// Browser-side lesson loading: raw markdown via Vite `?raw` imports,
// parsed with the same parser the validator uses, adapted to view AST.
// No generated files, no fetch, single pipeline with scripts/validate-lessons.ts.

import type { Lesson as ViewLesson } from '../components/types';
import { adaptLesson } from './adapt';
import { parseLesson } from './parse';

const modules = import.meta.glob<string>('../../lessons/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export interface LessonEntry {
  slug: string;
  title: string;
  order: number;
  lesson: ViewLesson;
}

let cache: LessonEntry[] | null = null;

export function getLessons(): LessonEntry[] {
  if (cache !== null) return cache;
  const entries: LessonEntry[] = [];
  for (const [path, raw] of Object.entries(modules)) {
    if (!path.endsWith('.md') || typeof raw !== 'string') continue;
    let parsed;
    try {
      parsed = parseLesson(raw);
    } catch {
      continue;
    }
    if (parsed.frontmatter.id === 'template-note') continue;
    entries.push({
      slug: parsed.frontmatter.id,
      title: parsed.frontmatter.title,
      order: parsed.frontmatter.order,
      lesson: adaptLesson(parsed),
    });
  }
  entries.sort((a, b) => a.order - b.order);
  cache = entries;
  return entries;
}

export function getLesson(slug: string): ViewLesson | undefined {
  return getLessons().find((e) => e.slug === slug)?.lesson;
}
