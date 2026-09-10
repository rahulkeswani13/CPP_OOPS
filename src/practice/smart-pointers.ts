import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/smart-pointers/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const smartPointersFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface SmartPointersExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const smartPointersExercises: readonly SmartPointersExercise[] = [
  {
    directory: 'factory-replace', title: 'Replace a raw-pointer factory with unique ownership', level: 'L1',
    objective: 'Return a sole owner from a parcels fee factory for weights 0, 5, 6, throwing on negative input with no live box left behind.',
    hint: 'A factory either returns a live owner or throws; release moves the freeing duty to your hands while get never does.',
    rubric: 'Show fees 0, 4, 9 on the boundary weights, a throwing negative road with zero live boxes, and one acquisition balanced by one release.',
  },
  {
    directory: 'transfer-handoff', title: 'Hand ownership across a boundary exactly once', level: 'L2',
    objective: 'Move a factory-built box into a by-value sink with a visible std::move, reading the source as empty afterward.',
    hint: 'std::move enables the transfer; the move constructor clears the source. A copy attempt is a compile error, not a sharing shortcut.',
    rubric: 'Show the sink observing the value, the source reading empty, and balanced counts; name why the copy variant cannot compile.',
  },
  {
    directory: 'project-c-service', title: 'Own the Project C fee service under failure', level: 'L4',
    objective: 'Acquire a dynamically owned parcels fee service with deterministic failures, keeping old state on failed updates and freeing exactly once.',
    hint: 'Acquire into a unique_ptr inside the factory; validate aside and commit only on success; observers borrow inside the owner’s life.',
    rubric: 'Show boundary quotes with doubled express fees, a throwing acquisition that builds nothing, a failed update that keeps markup, and one release.',
  },
];
