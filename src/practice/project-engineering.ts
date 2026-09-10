import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/project-engineering/**/*.{cpp,hpp,md,txt}', {
  query: '?raw', import: 'default', eager: true,
});

export const projectEngineeringFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface ProjectEngineeringExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
  /** Multi-line compile-each-TU-then-link command shown on the practice card. */
  build?: string;
}

export const projectEngineeringExercises: readonly ProjectEngineeringExercise[] = [
  {
    directory: 'cmake-build', title: 'Describe a warning-clean repeatable build', level: 'L1',
    objective: 'Split a single-file parcels calculator into catalog.hpp, catalog.cpp, and a main file; describe the build in CMakeLists.txt with warnings on; build from a clean directory.',
    hint: 'Configure from a clean directory: wipe build/ before reconfiguring, or a stale object will answer for code you already changed.',
    rubric: 'Show the configure command plus the build command (or every per-unit compile plus the link). Name which stage each failure belonged to. Rebuild warning-clean on demand.',
    build: 'cmake -S practice/project-engineering/cmake-build -B /tmp/cpp-oops-projeng-build\\ncmake --build /tmp/cpp-oops-projeng-build\\n/tmp/cpp-oops-projeng-build/report-app',
  },
  {
    directory: 'failure-tests', title: 'Boundary and failure tests with loud checks', level: 'L1',
    objective: 'Harden the parcels fee suite: fixed boundary inputs 0, 5, and 6, one non-positive input, and the express_fee doubling, each checked against an expectation written from the brief.',
    hint: 'Write each expectation from the brief before reading the implementation; a test recomputing its expectation from the code agrees with any price.',
    rubric: 'Check weights 0, 5, 6 plus a non-positive input against 0, 4, 9; check the doubling and the 13 total. Fail loudly with the band named on any moved price.',
    build: 'c++ -std=c++20 -Wall -Wextra -Wpedantic \\\\\\n  practice/project-engineering/failure-tests/solution.cpp -o /tmp/cpp-oops-projeng-failure\\n/tmp/cpp-oops-projeng-failure',
  },
  {
    directory: 'debug-trace', title: 'Debugger investigation with an expected-vs-actual table', level: 'L2',
    objective: 'Diagnose a wrong report total the disciplined way: reproduce it, inspect the live running total row by row, record the expected-vs-actual table, and repair exactly the convicted row.',
    hint: 'The first row where actual departs from expected is the defect address; everything above it is alibi, everything below it is fallout.',
    rubric: 'Reproduce total 8 before any edit. Fill the table from debugger-printed values and convict the third row. Change only that row and rerun to PASS.',
    build: 'c++ -std=c++20 -Wall -Wextra -Wpedantic -g \\\\\\n  practice/project-engineering/debug-trace/starter.cpp -o /tmp/cpp-oops-projeng-trace-starter\\n/tmp/cpp-oops-projeng-trace-starter',
  },
  {
    directory: 'sanitizer-sweep', title: 'Sanitizer sweep with purpose and limits stated', level: 'L1',
    objective: 'Sweep a defined parcels program under AddressSanitizer and UndefinedBehaviorSanitizer and state the green run with its purpose and its limits: evidence about the tested configuration, never proof.',
    hint: 'Sanitizers observe defect classes; checks observe prices. Neither tool covers the other class, so keep both.',
    rubric: 'Run PASS in the ordinary build and in the -fsanitize=address,undefined build. Carry a PURPOSE sentence and a LIMITS sentence with no proof claim.',
    build: 'c++ -std=c++20 -Wall -Wextra -Wpedantic -fsanitize=address,undefined \\\\\\n  practice/project-engineering/sanitizer-sweep/solution.cpp -o /tmp/cpp-oops-projeng-sweep-asan\\n/tmp/cpp-oops-projeng-sweep-asan',
  },
  {
    directory: 'change-request', title: 'Project E core: extend the report without a rewrite', level: 'L5',
    objective: 'Add the express-fee column beside the existing fee column: old lines, prices, and checks untouched, new checks beside them, clean rebuild from an emptied build directory.',
    hint: 'Additions sit beside old behavior. An edit to an old check to make it pass is the regression smell.',
    rubric: 'Keep fee lines 0, 4, 9 with total 13 exactly as before. Add express lines 0, 8, 18 with express total 26. Leave catalog sources, prices, and old checks unchanged.',
    build: 'c++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\\\\n  practice/project-engineering/change-request/catalog.cpp -o /tmp/cpp-oops-projeng-change-catalog.o\\nc++ -std=c++20 -Wall -Wextra -Wpedantic -c \\\\\\n  practice/project-engineering/change-request/solution.cpp -o /tmp/cpp-oops-projeng-change-solution.o\\nc++ /tmp/cpp-oops-projeng-change-catalog.o /tmp/cpp-oops-projeng-change-solution.o \\\\\\n  -o /tmp/cpp-oops-projeng-change\\n/tmp/cpp-oops-projeng-change',
  },
];
