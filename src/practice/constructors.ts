import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/constructors/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const constructorsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface ConstructorsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const constructorsExercises: readonly ConstructorsExercise[] = [
  {
    directory: 'validated-parcel', title: 'Construct validated parcel values', level: 'L4',
    objective: 'Build a guarded Parcel whose every constructor path normalizes negatives to 0 and prices the 0/4/9 fee bands on weights 0, 5, and 6.',
    hint: 'Build the member in the initializer list from a normalizing helper; let the default constructor delegate.',
    rubric: 'Show the failing check before and the passing run after. Name the rule each fix restores.',
  },
  {
    directory: 'lifetime-log', title: 'Print deterministic lifetime events', level: 'L2',
    objective: 'Log composed-member construction (AB) and reverse destruction (ba) and prove list-text reorders change nothing.',
    hint: 'Read the declarations, not the colon: members build in declaration order and die in reverse.',
    rubric: 'Show the failing log before and the passing log after. State why the list reorder could never repair it.',
  },
  {
    directory: 'aggregate-vs-guarded', title: 'Compare aggregate and guarded creation', level: 'L4',
    objective: 'Show the aggregate keeps any braces while the guard normalizes and prices correctly on weights 0, 5, and 6.',
    hint: 'Do not fix the bundle; inert data needs no guard. Fix the guarded fee bands.',
    rubric: 'Show the failing check before and the passing run after. State when a bundle fits and when a guard is required.',
  },
];
