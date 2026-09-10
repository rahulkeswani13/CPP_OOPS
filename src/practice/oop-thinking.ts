import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/oop-thinking/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const oopThinkingFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface OopThinkingExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const oopThinkingExercises: readonly OopThinkingExercise[] = [
  {
    directory: 'validated-item', title: 'Guard one item with an invariant', level: 'L2',
    objective: 'Build an Item class with private price, quantity, and weight plus validating setters; prove a rejected update leaves the old state whole.',
    hint: 'Check before you change: return false first, assign only on the valid path.',
    rubric: 'Show the accepted values holding and each rejected update reporting false with state unchanged. Name the invariant in one sentence.',
  },
  {
    directory: 'cart-line', title: 'Compose one item into a priced cart line', level: 'L3',
    objective: 'Own one Item by value inside a CartLine and price the frozen fixtures: BOOK totals 28, MUG totals 17, MUG express totals 26.',
    hint: 'The fee reads the owned item weight; a const line must still price, so the reader is const.',
    rubric: 'Show all three fixture totals plus a rejected negative quantity leaving the line whole. Explain why the item is owned, not borrowed.',
  },
  {
    directory: 'value-vs-class', title: 'Discount in two shapes, invariant intact in one', level: 'L4',
    objective: 'Add a 0..100 percent discount to the ItemValue struct shape and the Item class shape; reject a 150-percent discount with state unchanged in both.',
    hint: 'The free function must repeat the range check by hand; the member owns it once. Compare where the guard lives.',
    rubric: 'Show both shapes agreeing on a 25-percent discount and both refusing 150 percent. Defend which shape you would keep for live stock.',
  },
];
