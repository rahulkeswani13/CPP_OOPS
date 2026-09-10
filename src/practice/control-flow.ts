import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/control-flow/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const controlFlowFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface ControlFlowExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const controlFlowExercises: readonly ControlFlowExercise[] = [
  {
    directory: 'branch-decisions', title: 'Decide with else-if and switch', level: 'L2',
    objective: 'Price parcels with an else-if chain and name sizes with a switch on an enum class. Trace the boundary weights 0, 5, and 6 by hand before running.',
    hint: 'Middle values pass under either < or <=. Only the exact boundary weights expose a threshold defect.',
    rubric: 'Show predicted prices for 0, 1, 5, and 6 before running, plus both glyphs. Name the rule each fix restores.',
  },
  {
    directory: 'boundary-repair', title: 'Repair laps and a stray semicolon', level: 'L3',
    objective: 'Count exactly n laps and repair a stray semicolon that ends an if early.',
    hint: 'List the values i takes for n = 1. Read `if (n < 0);` aloud as "do nothing".',
    rubric: 'Show the failing counts before and the passing counts after. Explain each repair in one sentence.',
  },
  {
    directory: 'two-loop-forms', title: 'Same sum as for and while', level: 'L2',
    objective: 'Implement the 1..n sum as a while loop that matches the for reference on 0, 1, 5, and 100.',
    hint: 'Lay init, condition, body, and progress side by side across both spellings.',
    rubric: 'Show both forms agreeing on all four inputs. Name which spelling you would keep for a known count, and why.',
  },
  {
    directory: 'termination-proof', title: 'Argue a loop finishes, then prove it', level: 'L4',
    objective: 'Count integer halvings to zero and write the termination argument: what shrinks and why it must reach 0.',
    hint: 'Trace n = 1 first: it is positive, so it needs one more halving.',
    rubric: 'Give the lap counts for 0, 1, 7, 8, and 100 plus the two-sentence termination argument.',
  },
];
