import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/polymorphism/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const polymorphismFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface PolymorphismExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const polymorphismExercises: readonly PolymorphismExercise[] = [
  {
    directory: 'dispatch-trace', title: 'Trace virtual dispatch by hand', level: 'L2',
    objective: 'Predict dispatch outputs through a base reference, a base pointer, a non-virtual tag, and an owned-pointer borrow before running. Fix the express arithmetic on the boundary weights 0, 5, and 6.',
    hint: 'Trace each call in three steps: declared handle type, object behind it, then virtual-from-object versus non-virtual-from-handle.',
    rubric: 'Show hand predictions for 0, 5, and 6 across all four handle shapes before running. Name the rule each fix restores.',
  },
  {
    directory: 'parcel-store', title: 'Two stores behind one small interface', level: 'L4',
    objective: 'Implement VectorStore and MapStore behind the frozen IParcelStore interface so one shared behavioral contract passes for both, then prove destruction through owning base pointers with live counts.',
    hint: 'Reuse band_fee instead of re-implementing the bands. Every constructor increment needs its destructor decrement.',
    rubric: 'Show the identical contract passing for both stores plus both live counts returning to zero. Defend why the interface stays at three operations.',
  },
  {
    directory: 'slicing-signatures', title: 'Repair three hierarchy defects', level: 'L3',
    objective: 'Repair a by-value receipt that slices, a derived receipt that drops const, and a derived quote that takes double, so every boundary check prices correctly.',
    hint: 'Read the parameter list before the body: a missing & slices before the first line runs. Compare each derived signature character by character.',
    rubric: 'Show the failing checks before and the passing checks after. Explain each repair in one sentence and name which one override would have caught.',
  },
  {
    directory: 'error-order', title: 'Order handlers derived-first, catch by reference', level: 'L2',
    objective: 'Repair the parcel classifier so overweight parcels report over:2 and empty parcels report parcel:1, by ordering handlers most-derived-first and catching by const reference.',
    hint: 'The first matching handler wins, so a base handler above a derived one makes it dead on arrival. Catching by value copies only the base part.',
    rubric: 'Show the misrouted diagnoses before and the correct routing after. Explain what slicing cuts from a caught error object.',
  },
];
