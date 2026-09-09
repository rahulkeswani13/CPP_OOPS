import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/primer/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const primerFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface PrimerExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const primerExercises: readonly PrimerExercise[] = [
  {
    directory: 'trace-calls', title: 'Trace a call and return', level: 'L2',
    objective: 'Predict the value handed back through two stacked function calls before running the program. Compare your hand trace with the printed result.',
    hint: 'Read each labeled box top to bottom. A function call pauses the caller; return hands one value back and resumes where it left off.',
    rubric: 'Show your predicted value for every box before running. Name which function runs first and what each return hands back.',
  },
  {
    directory: 'init-braces', title: 'Initialize with braces', level: 'L1',
    objective: 'Build whole-number and decimal boxes with {} and watch the compiler refuse a narrowing value that does not fit.',
    hint: 'Braces {} mean “only if it fits exactly”. A decimal like 2.5 never fits in a whole-number int box.',
    rubric: 'Show the passing {} builds and the refused narrowing line. Explain in one sentence why the compiler stops you.',
  },
  {
    directory: 'const-lock', title: 'Lock a box with const', level: 'L1',
    objective: 'Mark a box const (a locked box) and confirm the compiler stops every later write to it while reads keep working.',
    hint: 'const goes in front of the box label: const int limit{10};. Reading a locked box is fine; writing to it is a compile error.',
    rubric: 'Show the rejected reassignment and one passing read. Explain what “locked” promises to every reader of the box.',
  },
  {
    directory: 'nickname-ref', title: 'Alias with a nickname', level: 'L1',
    objective: 'Give a box a nickname (a reference alias) and show that writing through the nickname changes the original box.',
    hint: 'int& nick = age; makes nick a second name for the same box, not a copy. Writing nick writes age.',
    rubric: 'Show the original value changing through the nickname. Explain why a nickname must name a box the moment it is created.',
  },
  {
    directory: 'string-bool', title: 'Text and yes-no boxes', level: 'L2',
    objective: 'Hold words in a std::string box and a yes-no answer in a bool box, then print both to confirm their values.',
    hint: 'A std::string box holds a word like "hi"; a bool box holds exactly true or false. Print each box to check your prediction.',
    rubric: 'Predict both printed values before running. Explain which header each box type needs and why.',
  },
  {
    directory: 'compose', title: 'Stack two functions', level: 'L2',
    objective: 'Stack two small functions so the output of one feeds the next. Trace the whole chain by hand, then run to confirm.',
    hint: 'Draw one box per step and pause the caller at each call. The inner function finishes first and hands its value outward.',
    rubric: 'Show the hand trace for every intermediate value. Name the order the functions finish in.',
  },
  {
    directory: 'narrowing-fix', title: 'Repair a narrowing bug', level: 'L3',
    objective: 'Repair a starter the {} check catches: keep the refused narrowing line out and deliver the intended value another way.',
    hint: 'The {} refusal is the diagnosis, not the enemy. Decide what the value should be, then build a box that honestly holds it.',
    rubric: 'Show the original refused line and your passing repair. Explain why the fix keeps the value honest instead of silencing the check.',
  },
  {
    directory: 'dangling-diagnose', title: 'Spot a dangling nickname', level: 'L3',
    objective: 'Diagnose a nickname that outlives its box (a returned local reference). Repair it so no nickname ever points at a destroyed box.',
    hint: 'A box created inside a function is recycled when the function ends. Never hand out a nickname to a box that is about to be recycled.',
    rubric: 'Name which box is destroyed and which nickname dangles. Explain why the harness reports “invalid” instead of running the broken read.',
  },
  {
    directory: 'reseat-myth', title: 'Break the reseat myth', level: 'L3–L4',
    objective: 'Show that assigning through a nickname writes into the original box and can never rebind the nickname to a different box.',
    hint: 'nick = other writes other’s value INTO nick’s box. After that line, nick still names the first box — only its contents changed.',
    rubric: 'Show both boxes before and after the assignment. State in one sentence what “nick = x” really does.',
  },
  {
    directory: 'explain-snippet', title: 'Explain a tiny program', level: 'L4',
    objective: 'Read a 12-line program end to end: trace every box, defend each choice ({} vs const vs nickname), and state the final output.',
    hint: 'Work box by box: label, lock state, and nickname links. Every {} , const, and & in the snippet is a deliberate, defensible choice.',
    rubric: 'Give the exact final output plus one defended reason per language choice. An undefended claim earns no credit.',
  },
];
