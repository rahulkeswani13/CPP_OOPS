import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/solid-patterns/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const solidPatternsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface SolidPatternsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const solidPatternsExercises: readonly SolidPatternsExercise[] = [
  {
    directory: 'inject-storage', title: 'Hand the storage in', level: 'L2',
    objective: 'Route store_report through its injected Storage& so both ListStorage and TallyStorage observe their own records: charges 4 for weight 5, 9 for weight 6, 0 for weight 0.',
    hint: 'A Storage& nobody writes to means the creation choice is hiding somewhere else; deleting the global is the repair.',
    rubric: 'Show both storages empty before and each counting its own rows after. Name which implementation runs at each call site.',
  },
  {
    directory: 'add-archive', title: 'Grow behavior without editing callers', level: 'L3',
    objective: 'Add ArchiveStorage (one "weight:charge" line per record) behind the existing Storage interface without touching store_report or its callers: weight 5 records 5:4, the list path still prices 6 at 9.',
    hint: 'Count the places a fourth backend would touch: a new class means one; a tag means the function plus every caller.',
    rubric: 'Show existing callers untouched, the new implementation covered by the shared behavioral check, and the tag-switch variant rejected.',
  },
  {
    directory: 'test-double', title: 'Prove the boundary is testable', level: 'L3',
    objective: 'Write RecordingStorage so it observes every store_report call in order: weights 5, 6, 0 read back as charges 4, 9, 0 with count 3.',
    hint: 'A double records first and interprets never; zero is a real observation, not nothing happening.',
    rubric: 'Show the ordered history before/after, plus rejection of the hardcoded and zero-filtering doubles.',
  },
  {
    directory: 'remove-abstraction', title: 'Delete the layer that earns no keep', level: 'L4',
    objective: 'Remove the one-implementation formatter hierarchy and format the day report with a plain free function so run_day reads exactly total 13; keep the injected Storage, which earns keep.',
    hint: 'Ask each layer who its second customer is; then name what you kept and the cost that kept it.',
    rubric: 'Show the hidden-global output before, the plain-function line after, and a change-plus-testing cost defense naming the kept injection and the deleted layer.',
  },
];
