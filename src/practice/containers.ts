import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/containers/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const containersFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface ContainersExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const containersExercises: readonly ContainersExercise[] = [
  {
    directory: 'grow-store', title: 'Grow a vector parcel store', level: 'L2',
    objective: 'Push the boundary weights 0, 5, and 6 into a vector store and total the 0/4/9 fee bands with a full-range hand loop.',
    hint: 'Walk every valid index from 0 while i < size(); reserve books room, resize adds elements.',
    rubric: 'Show the failing check before and the passing run after. Name the rule each fix restores.',
  },
  {
    directory: 'reserve-room', title: 'Book room without adding labels', level: 'L2',
    objective: 'Reserve room for 8 labels with size staying 0, then push 3 labels and count them with size, never capacity.',
    hint: 'reserve grows capacity without adding elements; only size counts what is held.',
    rubric: 'Show the failing check before and the passing run after. State why capacity is not a count.',
  },
  {
    directory: 'search-loop', title: 'Search the cart with an ordinary loop', level: 'L4',
    objective: 'Find the first duplicate name with a size_t hand loop, report misses as -1, and hold on empty, duplicate, and 1000-row carts.',
    hint: 'Start at 0, return the first match, and report a miss as -1, never as size().',
    rubric: 'Show the failing check before and the passing run after. State the miss convention and the bound.',
  },
];
