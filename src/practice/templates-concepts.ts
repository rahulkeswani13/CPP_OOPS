import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/templates-concepts/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const templatesConceptsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface TemplatesConceptsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const templatesConceptsExercises: readonly TemplatesConceptsExercise[] = [
  {
    directory: 'max-of', title: 'One constrained maximum for many types', level: 'L2',
    objective: 'Repair a generic maximum constrained by std::totally_ordered. Prove it on int, double, an explicit-argument mixed call, and strings.',
    hint: 'Read the ternary aloud: "if a is less than b, keep …". The mixed call needs its explicit argument.',
    rubric: 'Show the failing pair before and the passing pairs after. Name the rule the constraint enforces.',
  },
  {
    directory: 'count-if-parcels', title: 'Extract one generic counting algorithm', level: 'L4',
    objective: 'Extract count_if_matching over any iterator pair with any predicate. Prove it on the fixed fee bands with empty, duplicate, and large inputs.',
    hint: 'Read the walk as begin-to-end with the end sentinel never dereferenced. The capture carries the target price by value.',
    rubric: 'Show expected counts for 0, 5, 6, empty, duplicates, and 1000 inputs. State the morning-alignment assumption for Project D storage.',
  },
  {
    directory: 'constexpr-sum', title: 'Prove totals at build time', level: 'L2',
    objective: 'Prove triangular totals with static_assert, confirm them at run time, and select labels with a discarded if constexpr branch.',
    hint: 'Pair the numbers 0..n by hand for n = 4 before trusting a formula. The discarded arm may name operations this blank lacks.',
    rubric: 'Show both static_assert lines building, run outputs for 0, 1, 4, 6, and 100, and both kind labels.',
  },
];
