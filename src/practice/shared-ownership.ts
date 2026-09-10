import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/shared-ownership/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const sharedOwnershipFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface SharedOwnershipExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const sharedOwnershipExercises: readonly SharedOwnershipExercise[] = [
  {
    directory: 'repair-cycle', title: 'Break a shared ownership cycle', level: 'Practice',
    objective: 'Weaken one partner link to weak_ptr and lock it at each visit so both nodes are destroyed after both outside owners release.',
    hint: 'Read the counts: each node sits at 2 while linked. Only fewer owning links bring both to zero.',
    rubric: 'Show destroyed reaching 2 after both releases with linking intact. Name why one reset or one repoint cannot fix a cycle.',
  },
  {
    directory: 'observer-registry', title: 'Lifetime-aware subscribers with explicit unsubscribe', level: 'Practice',
    objective: 'Hold weak_ptr entries, lock at each notify so only live observers are called, prune the expired, and unsubscribe exactly by name.',
    hint: 'Subscribing must not change any count. Notify by locking each entry; expiry is a normal answer, not a surprise.',
    rubric: 'Show a released observer destroyed and silent, the named unsubscribe exact, and every observer destroyed at the end.',
  },
];
