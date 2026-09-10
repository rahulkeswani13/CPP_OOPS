import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/operators/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const operatorsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface OperatorsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const operatorsExercises: readonly OperatorsExercise[] = [
  {
    directory: 'money-core', title: 'Grow +=, derive +, print with <<', level: 'L2',
    objective: 'Build the Money arithmetic core in cents across the fee bands: member +=, derived free +, and << output. Trace chaining and boundaries by hand before running.',
    hint: 'The check that rereads the left operand after a + is the one that catches a mutating plus.',
    rubric: 'Show the failing left-operand check before and the passing run after. Name the rule each repair restores.',
  },
  {
    directory: 'money-compare', title: 'Default == with <=>, prove it with sort', level: 'L3',
    objective: 'Default == together with <=> and prove consistency with a client algorithm: sort a fee table and find a value. Probe broken comparators pairwise, never by sorting.',
    hint: '!(mid < mid) is the fastest ordering probe. Sorting with a broken comparator is undefined behavior.',
    rubric: 'Show the sorted table with equals adjacent and ==, plus the find result. Explain why sort is the consistency proof.',
  },
  {
    directory: 'conversion-guard', title: 'Explicit cents, symmetric free +', level: 'L3',
    objective: 'Guard Money with an explicit constructor plus symmetric free + overloads. Prove int and double no longer hop silently while brace construction still works.',
    hint: 'is_convertible_v asks about silent hops; is_constructible_v asks about spelled-out braces. The fix is overloads, not a wider constructor.',
    rubric: 'Show both conversion probes before and after, plus both operand orders totaling the same. Name which overload each order reaches.',
  },
];
