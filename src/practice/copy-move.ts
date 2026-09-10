import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/copy-move/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const copyMoveFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface CopyMoveExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const copyMoveExercises: readonly CopyMoveExercise[] = [
  {
    directory: 'move-construct', title: 'Construct with transfer', level: 'L2',
    objective: 'Add an explicit non-throwing move constructor to a noncopyable claim owner, transferring the handle with std::exchange across single moves, chained moves, and factory returns.',
    hint: 'Take the handle with std::exchange and leave the source holding the empty sentinel; the moved-from ticket stays valid and destroys silently.',
    rubric: 'Show one live handle across single and chained moves, a factory value that owns, a throwing acquisition that builds nothing, and exactly-once release with no duplicate ownership.',
  },
  {
    directory: 'move-assign', title: 'Assignment and self-move', level: 'L2',
    objective: 'Implement move assignment for the noncopyable claim owner: release the destination handle, transfer with std::exchange, and survive self-move as a no-op.',
    hint: 'Check this == &other before releasing anything; after the check, release the old handle, then take with std::exchange.',
    rubric: 'Show the old destination handle released, the source emptied, assignment from empty emptying the destination, self-move preserving ownership, and exactly-once release everywhere.',
  },
  {
    directory: 'rule-of-zero', title: 'Compose, do not hand-roll', level: 'L4',
    objective: 'Build a ParcelRecord from standard members only with zero handwritten special members, proving default copies and moves stay coherent across fee bands 0, 5, and 6.',
    hint: 'The fix is deletion: remove the hand-written operation and let the default copy every member, including future ones.',
    rubric: 'Show boundary fees 0, 4, 9 with doubled express fees, independent copies, full-member moves, safe self-assignment, and the one-sentence comparison against the claim-ticket owner.',
  },
];
