import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/exceptions/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const exceptionsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface ExceptionsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const exceptionsExercises: readonly ExceptionsExercise[] = [
  {
    directory: 'status-optional', title: 'Report absence and failure honestly', level: 'L1',
    objective: 'Report failure through a return status and absence through std::optional for one parcels lookup, checking every call site.',
    hint: 'A status the caller never tests is a silent lie; absence is std::nullopt, never a sentinel.',
    rubric: 'Show failure reported as false with untouched output and absence as nullopt. Name the channel each fix restores.',
  },
  {
    directory: 'catch-handler', title: 'Route kinds to exact handlers', level: 'L2',
    objective: 'Answer three failure kinds through exact-type handlers before the catch-all, and re-signal the unchanged error with a bare throw.',
    hint: 'Clauses are tried top to bottom; a bare throw; keeps the cause while a fresh throw loses it.',
    rubric: 'Show answers 1, 2, 3 for the three kinds plus a relayed same error. Name the rule each fix restores.',
  },
  {
    directory: 'ctor-unwind', title: 'Survive a throwing constructor', level: 'L3',
    objective: 'Hold every construction step in a member owner so a throwing body unwinds cleanly with balanced counts and no half-built object.',
    hint: 'The destructor cannot rescue a failed birth; only finished members unwind, newest first.',
    rubric: 'Show balanced counts on both paths and the completion flag down on failure. Name the unowned step each fix anchors.',
  },
  {
    directory: 'commit-update', title: 'Commit a batch with a strong guarantee', level: 'L4',
    objective: 'Validate a fee batch aside and commit with a nonthrowing swap, so failure leaves the live cart exactly as before.',
    hint: 'Cleanup releases resources; only rollback restores what observers saw. A vector swap commits; element loops do not.',
    rubric: 'Show the cart identical after a bad batch and fully applied after a clean one. Name why the commit cannot fail.',
  },
];
