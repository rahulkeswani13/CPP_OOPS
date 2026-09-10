import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/const-safety/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const constSafetyFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface ConstSafetyExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const constSafetyExercises: readonly ConstSafetyExercise[] = [
  {
    directory: 'audit-api', title: 'Audit a cart API for mutation and lifetime', level: 'L4',
    objective: 'Mark cart readers const, close the escaping items() handle, and make the cached total refresh when weights change. State the guarantee of each operation.',
    hint: 'A cache needs an invalidation story; a const door that lends a mutable handle guards nothing.',
    rubric: 'Show the stale total and the escape before, and the refreshed total plus deep-read-only list after. State per-operation mutation and lifetime guarantees.',
  },
  {
    directory: 'safe-overloads', title: 'Split accessors by caller constness', level: 'L3',
    objective: 'Offer a const/nonconst accessor pair with a ref-qualified guard so reads take the read door and temporaries cannot enter the write door.',
    hint: 'Count which door ran with the read/write counters. A read that increments writes took the wrong door.',
    rubric: 'Show counter proof that const reads never write, plus one defended edit through the write door.',
  },
  {
    directory: 'reject-temporary-view', title: 'Refuse temporary-backed borrowing', level: 'L4',
    objective: 'Add a deleted string&& overload so temporaries are refused at compile time while named owners and literals keep working.',
    hint: 'Owning the parameter answers with a silent copy; only a deleted overload refuses. Literals need their own exact-match door.',
    rubric: 'Show the trait check failing before and passing after, and classify the unguarded stored view by its lifetime rule.',
  },
];
