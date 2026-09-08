import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/raii/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const raiiFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface RaiiExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const raiiExercises: readonly RaiiExercise[] = [
  {
    directory: 'trace', title: 'Trace lifetimes', level: 'L2',
    objective: 'Predict the release sequence in nested scopes before running the program. Compare your prediction with the registry’s recorded order.',
    hint: 'Track completed constructions and draw a boundary around each scope. Crossing a boundary destroys its live local objects in reverse order.',
    rubric: 'Explain each release event, not only the final count. Identify which resource is still live while the inner scope executes.',
  },
  {
    directory: 'guard-basics', title: 'Implement a guard', level: 'L2–L3',
    objective: 'Complete the starter so one successful acquisition has exactly one release. Keep copying disabled and test failure paths.',
    hint: 'The starter already acquires a handle. Add the missing cleanup to its destructor; do not manually release from the caller. A fully constructed member owner cleans up when a later member throws.',
    rubric: 'Check normal exit, early return, caught exceptions, and failed acquisition. Explain why the destructor cannot clean up an object that never finished construction.',
  },
  {
    directory: 'duplicate-release', title: 'Debug duplicate release', level: 'L3',
    objective: 'Run the intentionally broken starter. Diagnose why two wrappers release the same fake handle, then repair the ownership contract.',
    hint: 'Copying a handle number does not acquire a second resource. Decide which object owns and which only borrows.',
    rubric: 'Show the original failing check and your passing correction. Explain why ignoring duplicate releases would hide the design error.',
  },
  {
    directory: 'move-extension', title: 'Transfer ownership', level: 'L4',
    objective: 'Implement move construction and move assignment. Preserve the exercise contract: the source becomes empty and self-move preserves ownership.',
    hint: 'std::exchange can take a handle while replacing it with a sentinel. Move assignment must also dispose of the destination’s previous ownership.',
    rubric: 'Test moving into an occupied owner, destroying the moved-from owner, and self-move. Explain why std::move alone does not implement transfer.',
  },
];
