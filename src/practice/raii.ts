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
    directory: 'guard-basics', title: 'Implement a guard', level: 'L2–L3',
    objective: 'Complete the starter so one successful acquisition has exactly one release. Keep copying disabled and test failure paths.',
    hint: 'The starter already acquires a handle. Add the missing cleanup to its destructor; do not manually release from the caller. A fully constructed member owner cleans up when a later member throws.',
    rubric: 'Check normal exit, early return, caught exceptions, and failed acquisition. Explain why the destructor cannot clean up an object that never finished construction.',
  },
  {
    directory: 'acquire-fail', title: 'Handle acquisition failure', level: 'L2',
    objective: 'Make a failed open throw instead of returning a zombie session. Cover throwing and non-throwing factories without leaking or double-releasing.',
    hint: 'acquire_or_throw throws before the object exists, so a failed open has no destructor to run. Guard the empty state with the invalid sentinel; report try_open failure as nullptr.',
    rubric: 'Check the success path, the throwing open, an earlier owner surviving a later failure, try_open, and the empty session. Explain when a constructor should throw versus offer a factory.',
  },
  {
    directory: 'duplicate-release', title: 'Debug duplicate release', level: 'L3',
    objective: 'Run the intentionally broken starter. Diagnose why two wrappers release the same fake handle, then repair the ownership contract.',
    hint: 'Copying a handle number does not acquire a second resource. Decide which object owns and which only borrows.',
    rubric: 'Show the original failing check and your passing correction. Explain why ignoring duplicate releases would hide the design error.',
  },
  {
    directory: 'shared-cycle', title: 'Break shared cycles', level: 'L2',
    objective: 'Diagnose two shared_ptr edges keeping each other alive, then weaken the back edge so both nodes die with their locals.',
    hint: 'Exactly one direction between the nodes may own. A weak_ptr observes without changing use_count; lock() reaches the target only while it lives.',
    rubric: 'Show the surviving cycle, then the weak repair with use_count, lock, and expired evidence. Explain when shared ownership is worth it at all.',
  },
];
