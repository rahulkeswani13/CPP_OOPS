import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/threads/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const threadsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface ThreadsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const threadsExercises: readonly ThreadsExercise[] = [
  {
    directory: 'partition-join', title: 'Split fixed work across joined threads', level: 'L2',
    objective: 'Split six fixed parcel weights into two disjoint partitions, price each on its own jthread, and join both before reading the subtotals 13 and 17.',
    hint: 'Partitions are [first, last) ranges. List which index each one covers before running.',
    rubric: 'Show the traced subtotals 13 and 17 plus the combined 30. Name which join makes each slot visible.',
  },
  {
    directory: 'locked-total', title: 'Combine partition results under one lock', level: 'L2',
    objective: 'Add three finished partition subtotals (4, 13, 13) to one shared total with every update guarded by the same mutex.',
    hint: 'Price privately first; hold the lock only for the short total update.',
    rubric: 'Show the guarded total 30. Name the mutex and list every line that touches the shared total.',
  },
  {
    directory: 'ordering-proof', title: 'Argue race freedom in writing', level: 'L4',
    objective: 'Complete the five-step ordering proof (ownership, join visibility, same-mutex coverage, lifetimes, timing disclaimer) for the joined program.',
    hint: 'One sentence per step. Timing runs check determinism only and never enter the proof.',
    rubric: 'Give all five proof steps with the traced constants 13, 17, 30. Reject any timing-based claim explicitly.',
  },
  {
    directory: 'report', title: 'Project F: partitioned report with joined results', level: 'L4',
    objective: 'Print the partitioned catalog report (partition lines plus total 30) from two joined workers and one guarded total, with the written ordering proof.',
    hint: 'Trace the boundary weights 0, 5, 6 first: they decide the whole report.',
    rubric: 'Show the three report lines, the 50-round determinism agreement, and the five-step proof. A total without proof earns partial credit only.',
  },
];
