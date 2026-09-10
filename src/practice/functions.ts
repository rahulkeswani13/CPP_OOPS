import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/functions/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const functionsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface FunctionsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const functionsExercises: readonly FunctionsExercise[] = [
  {
    directory: 'trace-calls', title: 'Trace nested value and reference calls', level: 'L2',
    objective: 'Hand-trace nested calls that mix value and reference parameters, then confirm by running. Predict every printed number before compiling.',
    hint: 'Mark each parameter & at the door: copies stay local, nicknames reach the caller.',
    rubric: 'Show predicted output for every call before running. Name which parameter copied and which borrowed.',
  },
  {
    directory: 'const-borrow', title: 'Borrow text without copying', level: 'L2',
    objective: 'Repair a helper that copies its std::string input on every call: borrow it as const std::string& so locked boxes and temporaries still compile.',
    hint: 'A read-only job should borrow read-only. Try calling your fixed helper with a temporary.',
    rubric: 'Show the fixed signature accepting a locked box and a temporary. Explain why the borrow needs const.',
  },
  {
    directory: 'reseat-proof', title: 'Prove nicknames never reseat', level: 'L3',
    objective: 'Kill the reseat myth: show that nick = beta writes through into alpha (value changed, source unchanged, address never moved), unlike a pointer.',
    hint: 'Ask three questions after nick = beta: what is alpha, what is beta, what is &nick?',
    rubric: 'Give all three proofs (value, source, address) plus the pointer contrast. State the write-through rule in one sentence.',
  },
  {
    directory: 'dangling-diagnose', title: 'Classify a dangling return, repair by value', level: 'L3',
    objective: 'Classify a function that returns a reference to its local as invalid without running it, then repair it by returning by value.',
    hint: 'The local dies at its closing brace. What survives: the token, or a copy you took while it was live?',
    rubric: 'State the classification with the lifetime rule. Show the repaired function returning an owning value.',
  },
  {
    directory: 'recurse-sum', title: 'Same sum as loop and recursion', level: 'L2',
    objective: 'Implement the 1..n sum as recursion with a base case that matches the loop reference on 0, 1, 5, and 100. Repair a missing base case and a missing return.',
    hint: 'Name the base case first, then the smaller call. Every path must return.',
    rubric: 'Show both forms agreeing on all four inputs. State the base case and why the recursion must reach it.',
  },
];
