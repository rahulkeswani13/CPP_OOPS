import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/headers/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const headersFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface HeadersExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
  /** Multi-line compile-each-TU-then-link command shown on the practice card. */
  build?: string;
}

export const headersExercises: readonly HeadersExercise[] = [
  {
    directory: 'split-project', title: 'Split one file into a header and sources', level: 'L4',
    objective: 'Split a single-file fee calculator into calc.hpp, calc.cpp, and a main file; compile each source file, then link.',
    hint: 'Compile each .cpp on its own first; only link once every object file builds.',
    rubric: 'Show the compile commands plus the link command. Name which stage each failure belonged to.',
    build: 'c++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\n  practice/headers/split-project/calc.cpp -o /tmp/cpp-oops-headers-split-calc.o\nc++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\n  practice/headers/split-project/solution.cpp -o /tmp/cpp-oops-headers-split-solution.o\nc++ /tmp/cpp-oops-headers-split-calc.o /tmp/cpp-oops-headers-split-solution.o \\\n  -o /tmp/cpp-oops-headers-split\n/tmp/cpp-oops-headers-split',
  },
  {
    directory: 'link-error', title: 'Read the stage: compile ok, link failed', level: 'L2',
    objective: 'Diagnose a declared-but-never-defined fee_for: watch the compile pass and the link fail, then define it once and link both objects.',
    hint: 'Name the stage before touching any command: includes fix the compiler, objects fix the linker.',
    rubric: 'State the starter stage before repairing. Show both compiles plus the link. Explain why the wrong overload still fails.',
    build: 'c++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\n  practice/headers/link-error/calc.cpp -o /tmp/cpp-oops-headers-link-calc.o\nc++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\n  practice/headers/link-error/solution.cpp -o /tmp/cpp-oops-headers-link-solution.o\nc++ /tmp/cpp-oops-headers-link-calc.o /tmp/cpp-oops-headers-link-solution.o \\\n  -o /tmp/cpp-oops-headers-link\n/tmp/cpp-oops-headers-link',
  },
  {
    directory: 'guard-namespace', title: 'Unique guards plus a parcels namespace', level: 'L3',
    objective: 'Repair colliding guard macros and global names: unique guard per header, both fees in namespace parcels, qualified calls, three objects linked.',
    hint: 'A clearly-included name that is not declared means the header pasted empty: read the guard macros first.',
    rubric: 'Show both headers compiling in either include order. Show all three compiles plus the link. Name each failure stage.',
    build: 'c++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\n  practice/headers/guard-namespace/parcels.cpp -o /tmp/cpp-oops-headers-guard-parcels.o\nc++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\n  practice/headers/guard-namespace/rates.cpp -o /tmp/cpp-oops-headers-guard-rates.o\nc++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\n  practice/headers/guard-namespace/solution.cpp -o /tmp/cpp-oops-headers-guard-solution.o\nc++ /tmp/cpp-oops-headers-guard-parcels.o /tmp/cpp-oops-headers-guard-rates.o \\\n  /tmp/cpp-oops-headers-guard-solution.o -o /tmp/cpp-oops-headers-guard\n/tmp/cpp-oops-headers-guard',
  },
];
