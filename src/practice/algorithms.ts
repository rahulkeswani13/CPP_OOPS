import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/algorithms/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const algorithmsFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface AlgorithmsExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const algorithmsExercises: readonly AlgorithmsExercise[] = [
  {
    directory: 'find-cart', title: 'Replace hand search with find_if', level: 'L2',
    objective: 'Replace a stopped-early hand loop with std::find_if plus a borrowing lambda. Check against end before visiting, on every input including the empty cart.',
    hint: 'The last row and the empty cart expose a stopped-early loop. Compare against end first.',
    rubric: 'Show find_if with a const Item& predicate, an honest absence report, and first/middle/last/empty results.',
  },
  {
    directory: 'keyed-lookup', title: 'Probe keyed lookup with find', level: 'L2',
    objective: 'Index cart rows by SKU in a map and answer presence with find against end, so probing never inserts.',
    hint: 'Watch the size after probing a missing key. A const map reference refuses [] at compile time.',
    rubric: 'Show stored positions for hits, -1 for misses, and unchanged size and contents after every probe.',
  },
  {
    directory: 'erase-while-iterating', title: 'Drop rows with erase-remove', level: 'L3',
    objective: 'Remove every out-of-stock row with the erase-remove idiom, surviving adjacent matches with kept order intact.',
    hint: 'Erasing shifts the next row into the erased position. Stating which rows stay avoids revisiting by hand.',
    rubric: 'Show adjacent zero-qty rows both gone, kept order preserved, and empty/all-removed carts handled.',
  },
  {
    directory: 'view-lifetime', title: 'Borrow names with string_view', level: 'L3',
    objective: 'Build reorder labels by borrowing each live name through a string_view, with a borrow sentence naming the owner.',
    hint: 'Borrow first, then slice. The temporary-owner shape is classified by reading and never run.',
    rubric: 'Give exact labels for every row plus the borrow sentence: which owner outlives the last view use.',
  },
  {
    directory: 'sorted-report', title: 'Order a copy, dedup with a set', level: 'L4',
    objective: 'Sort a cart copy by (fee, name) with a strict comparator and gather reorder names unique and ordered, quoting each bound with its case.',
    hint: 'The tiebreak lives inside one comparator. A set gives uniqueness plus order for free.',
    rubric: 'Show (fee, name) order on a tied input, an untouched caller cart, unique ordered names, and cased bounds.',
  },
];
