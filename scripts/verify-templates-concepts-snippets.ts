// Verify the templates-concepts lesson snippets. Every executable claim in
// lessons/templates-concepts.md is compiled and run here so quiz answers are
// executed, not trusted. Rejected programs are verified by asserting the
// compile or link stage fails, alongside a repaired control that runs.
// Run: node --import tsx scripts/verify-templates-concepts-snippets.ts
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { codeFor, loadLesson, proseCodeBefore, splitAnnotatedFiles } from './lib/lesson-code.ts';

const lesson = loadLesson('lessons/templates-concepts.md');
const missingDefinitionQuiz = codeFor(lesson, 'l3-missing-definition-links');

// The L3 missing-definition fence lists three files behind banner comments.
// Split it into the header announcement, the main unit, and the defining unit
// so the link case compiles the lesson's own files.
const missingDefinitionFiles = splitAnnotatedFiles(proseCodeBefore(lesson, 'l3-missing-definition-links'));
const missingDefinitionNames = new Set(missingDefinitionFiles.map((file) => file.path));
if (!missingDefinitionNames.has('counter.hpp') || !missingDefinitionNames.has('main.cpp') || !missingDefinitionNames.has('counter.cpp')) {
  throw new Error('l3-missing-definition-links prose fence must annotate counter.hpp, counter.cpp, and main.cpp');
}
if (!missingDefinitionQuiz.includes('twice')) throw new Error('l3-missing-definition-links quiz fence is missing twice');

type SnippetCase = {
  name: string;
  code?: string;
  output?: string;
  signal?: NodeJS.Signals;
  rejects?: boolean;
  control?: string;
  controlOutput?: string;
  // Multi-TU link-stage case: the displayed annotated files compile to
  // objects, but joining them must fail. The control is a single TU.
  linkFiles?: { path: string; code: string }[];
  linkControl?: string;
  linkControlOutput?: string;
};

// Executable-claim cases. Each entry compiles and runs locally during
// authoring on Apple clang 21, C++20.
const cases: SnippetCase[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'templates-smoke-box',
    code: '#include <iostream>\ntemplate <typename T>\nstruct Box { T held; };\nint main() {\n    Box<int> prize{7};\n    std::cout << prize.held << \'\\n\';\n}\n',
    output: '7\n',
  },
  {
    // L1 deduction unit: per-call deduction plus the explicit-argument repair.
    name: 'l1-deduction',
    code: '#include <iostream>\ntemplate <typename T>\nT bigger(T a, T b) { return (a > b) ? a : b; }\nint main() {\n    std::cout << bigger(3, 7) << \'\\n\';\n    std::cout << bigger(2.5, 9.1) << \'\\n\';\n    std::cout << bigger<double>(3, 2.5) << \'\\n\';\n}\n',
    output: '7\n9.1\n3\n',
  },
  {
    // L1 class-template unit: type and non-type specializations carry values.
    name: 'l1-class-template',
    code: '#include <iostream>\ntemplate <typename T>\nstruct Box { T held; };\ntemplate <int N>\nstruct LapCounter { static constexpr int laps{N}; int done{0}; };\nint main() {\n    Box<int> prize{7};\n    LapCounter<5> race;\n    std::cout << prize.held << \'\\n\';\n    std::cout << race.laps << \'\\n\';\n}\n',
    output: '7\n5\n',
  },
  {
    // L1 dependent-name unit: typename confirms the dependent type reading.
    name: 'l1-dependent-typename',
    code: '#include <iostream>\n#include <vector>\ntemplate <typename Shelf>\nvoid show_first(const Shelf& shelf) {\n    typename Shelf::value_type top = shelf.front();\n    std::cout << top << \'\\n\';\n}\nint main() {\n    const std::vector<int> shelf{8, 9};\n    show_first(shelf);\n}\n',
    output: '8\n',
  },
  {
    // L1 constexpr unit: build-time proof plus run-time result.
    name: 'l1-constexpr',
    code: 'constexpr int tri(int n) { return n * (n + 1) / 2; }\nstatic_assert(tri(4) == 10);\n#include <iostream>\nint main() {\n    std::cout << tri(6) << \'\\n\';\n}\n',
    output: '21\n',
  },
  {
    // L2 substitution unit: accepted types instantiate per call.
    name: 'l2-accepted',
    code: '#include <iostream>\ntemplate <typename T>\nT bigger(T a, T b) { return (a > b) ? a : b; }\nint main() {\n    std::cout << bigger(3, 7) << \'\\n\';\n    std::cout << bigger(2.5, 9.1) << \'\\n\';\n}\n',
    output: '7\n9.1\n',
  },
  {
    // L2 rejected-substitution unit: one blank cannot be int and double.
    name: 'l2-rejected-mixed',
    code: '#include <iostream>\ntemplate <typename T>\nT bigger(T a, T b) { return (a > b) ? a : b; }\nint main() {\n    std::cout << bigger(3, 2.5) << \'\\n\';\n}\n',
    rejects: true,
    control: '#include <iostream>\ntemplate <typename T>\nT bigger(T a, T b) { return (a > b) ? a : b; }\nint main() {\n    std::cout << bigger<double>(3, 2.5) << \'\\n\';\n}\n',
    controlOutput: '3\n',
  },
  {
    // L2 constrained-overload unit: tightest surviving rule wins per call.
    name: 'l2-constrained-overload',
    code: '#include <concepts>\n#include <iostream>\n#include <string>\ntemplate <typename T>\nstd::string label(T) { return "plain"; }\ntemplate <typename T>\nrequires std::integral<T>\nstd::string label(T) { return "whole"; }\nint main() {\n    std::cout << label(3) << \'\\n\';\n    std::cout << label(2.5) << \'\\n\';\n}\n',
    output: 'whole\nplain\n',
  },
  {
    // L2/D2 over-tight rule unit: integral-only bigger rejects valid doubles.
    name: 'l2-overconstrained-rejects',
    code: '#include <concepts>\n#include <iostream>\ntemplate <typename T>\nrequires std::integral<T>\nT bigger(T a, T b) { return (a > b) ? a : b; }\nint main() {\n    std::cout << bigger(2.5, 9.1) << \'\\n\';\n}\n',
    rejects: true,
    control: '#include <iostream>\ntemplate <typename T>\nT bigger(T a, T b) { return (a > b) ? a : b; }\nint main() {\n    std::cout << bigger(2.5, 9.1) << \'\\n\';\n}\n',
    controlOutput: '9.1\n',
  },
  {
    // L2 discarded-branch unit: the *v arm never compiles for int.
    name: 'l2-discarded-branch',
    code: '#include <iostream>\n#include <type_traits>\ntemplate <typename T>\nint deref_or_zero(T v) {\n    if constexpr (std::is_pointer_v<T>) {\n        return *v;\n    } else {\n        return 0;\n    }\n}\nint main() {\n    int x{4};\n    int* p{&x};\n    std::cout << deref_or_zero(p) << \'\\n\';\n    std::cout << deref_or_zero(x) << \'\\n\';\n}\n',
    output: '4\n0\n',
  },
  {
    // L3 accidental-copy unit: by-value duplicates, const-ref borrows.
    name: 'l3-quiet-copies',
    code: '#include <iostream>\nstruct Counted {\n    static inline int copies{0};\n    Counted() = default;\n    Counted(const Counted&) { ++copies; }\n};\ntemplate <typename T>\nvoid take_value(T item) { (void)item; }\ntemplate <typename T>\nvoid take_borrow(const T& item) { (void)item; }\nint main() {\n    Counted c;\n    take_value(c);\n    take_borrow(c);\n    std::cout << Counted::copies << \'\\n\';\n}\n',
    output: '1\n',
    control: '#include <iostream>\nstruct Counted {\n    static inline int copies{0};\n    Counted() = default;\n    Counted(const Counted&) { ++copies; }\n};\ntemplate <typename T>\nvoid take_borrow(const T& item) { (void)item; }\nint main() {\n    Counted c;\n    take_borrow(c);\n    std::cout << Counted::copies << \'\\n\';\n}\n',
    controlOutput: '0\n',
  },
  {
    // L3 missing-definition unit: both units compile, the join fails. The main
    // unit inlines the header announcement because no header file is written
    // for this case; the other unit is the lesson's definition.
    name: 'l3-missing-definition-links',
    linkFiles: missingDefinitionFiles,
    linkControl: '#include <iostream>\ntemplate <typename T> T twice(T v) { return v + v; }\nint main() {\n    std::cout << twice(3) << \'\\n\';\n}\n',
    linkControlOutput: '6\n',
  },
  {
    // L4 exit-task unit: generic counter over the fixed fee bands.
    name: 'l4-exit-count',
    code: '#include <iostream>\n#include <vector>\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    else if (weight <= 5) { return 4; }\n    else { return 9; }\n}\ntemplate <typename It, typename Pred>\nint count_matching(It begin, It end, Pred pred) {\n    int count{0};\n    for (auto it = begin; it != end; ++it) {\n        if (pred(*it)) { count = count + 1; }\n    }\n    return count;\n}\nint main() {\n    const std::vector<int> weights{0, 5, 6, 5, 6, 0};\n    auto costs_nine = [](int w) { return fee(w) == 9; };\n    std::cout << count_matching(weights.begin(), weights.end(), costs_nine) << \'\\n\';\n}\n',
    output: '2\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Templates-concepts lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'templates-concepts-snippets-'));
const stdArgs = ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic'];
try {
  for (const entry of cases) {
    if (entry.linkFiles !== undefined) {
      const caseDirectory = join(directory, entry.name);
      mkdirSync(caseDirectory, { recursive: true });
      for (const file of entry.linkFiles) writeFileSync(join(caseDirectory, file.path), file.code);
      const mainSource = join(caseDirectory, 'main.cpp');
      const otherSource = join(caseDirectory, 'counter.cpp');
      const mainObject = join(directory, `${entry.name}-main.o`);
      const otherObject = join(directory, `${entry.name}-other.o`);
      const binary = join(directory, entry.name);
      const compileMain = spawnSync(compiler, [...stdArgs, '-c', mainSource, '-o', mainObject], { encoding: 'utf8', timeout: 30_000 });
      const compileOther = spawnSync(compiler, [...stdArgs, '-c', otherSource, '-o', otherObject], { encoding: 'utf8', timeout: 30_000 });
      if (compileMain.error !== undefined || compileMain.status !== 0) throw new Error(`${entry.name}: main unit should compile: ${compileMain.error?.message ?? compileMain.stderr}`);
      if (compileOther.error !== undefined || compileOther.status !== 0) throw new Error(`${entry.name}: other unit should compile: ${compileOther.error?.message ?? compileOther.stderr}`);
      const link = spawnSync(compiler, [mainObject, otherObject, '-o', binary], { encoding: 'utf8', timeout: 30_000 });
      if (link.error !== undefined || link.status !== 0) {
        console.log(`ok ${entry.name} (fails at link as taught)`);
      } else {
        throw new Error(`${entry.name}: expected a link failure, but the join succeeded`);
      }
      if (entry.linkControl !== undefined) {
        const controlSource = join(directory, `${entry.name}-control.cpp`);
        const controlBinary = join(directory, `${entry.name}-control`);
        writeFileSync(controlSource, entry.linkControl);
        const controlCompilation = spawnSync(compiler, [...stdArgs, controlSource, '-o', controlBinary], { encoding: 'utf8', timeout: 30_000 });
        if (controlCompilation.error !== undefined || controlCompilation.status !== 0) throw new Error(`${entry.name} control: ${controlCompilation.error?.message ?? controlCompilation.stderr}`);
        const controlRun = spawnSync(controlBinary, [], { encoding: 'utf8', timeout: 5_000 });
        if (controlRun.error !== undefined || controlRun.status !== 0 || (entry.linkControlOutput !== undefined && controlRun.stdout !== entry.linkControlOutput)) {
          throw new Error(`${entry.name} control: unexpected result ${controlRun.status}, stdout=${controlRun.stdout}, stderr=${controlRun.stderr}, error=${controlRun.error?.message ?? ''}`);
        }
        console.log(`ok ${entry.name} control`);
      }
      continue;
    }
    if (entry.code === undefined) throw new Error(`${entry.name}: case has no code`);
    const source = join(directory, `${entry.name}.cpp`);
    const binary = join(directory, entry.name);
    writeFileSync(source, entry.code.replaceAll('__SNIPPET_TMP__', directory));
    const compilation = spawnSync(compiler, [...stdArgs, source, '-o', binary], { encoding: 'utf8', timeout: 30_000 });
    if (entry.rejects === true) {
      if (compilation.error !== undefined || compilation.status !== 0) {
        console.log(`ok ${entry.name} (rejected as taught)`);
      } else {
        throw new Error(`${entry.name}: expected rejection, but it compiled`);
      }
      if (entry.control !== undefined) {
        const controlSource = join(directory, `${entry.name}-control.cpp`);
        const controlBinary = join(directory, `${entry.name}-control`);
        writeFileSync(controlSource, entry.control);
        const controlCompilation = spawnSync(compiler, [...stdArgs, controlSource, '-o', controlBinary], { encoding: 'utf8', timeout: 30_000 });
        if (controlCompilation.error !== undefined || controlCompilation.status !== 0) throw new Error(`${entry.name} control: ${controlCompilation.error?.message ?? controlCompilation.stderr}`);
        const controlRun = spawnSync(controlBinary, [], { encoding: 'utf8', timeout: 5_000 });
        if (controlRun.error !== undefined || controlRun.status !== 0 || (entry.controlOutput !== undefined && controlRun.stdout !== entry.controlOutput)) {
          throw new Error(`${entry.name} control: unexpected result ${controlRun.status}, stdout=${controlRun.stdout}, stderr=${controlRun.stderr}, error=${controlRun.error?.message ?? ''}`);
        }
        console.log(`ok ${entry.name} control`);
      }
      continue;
    }
    if (compilation.error !== undefined || compilation.status !== 0) throw new Error(`${entry.name}: ${compilation.error?.message ?? compilation.stderr}`);
    const run = spawnSync(binary, [], { encoding: 'utf8', timeout: 5_000 });
    if (entry.signal !== undefined) {
      if (run.signal !== entry.signal) {
        throw new Error(`${entry.name}: expected ${entry.signal}, got signal=${run.signal}, status=${run.status}, stderr=${run.stderr}`);
      }
      console.log(`ok ${entry.name} (terminates with ${entry.signal} as taught)`);
      continue;
    }
    if (run.error !== undefined || run.status !== 0 || (entry.output !== undefined && run.stdout !== entry.output)) {
      throw new Error(`${entry.name}: unexpected result ${run.status}, stdout=${run.stdout}, stderr=${run.stderr}, error=${run.error?.message ?? ''}`);
    }
    console.log(`ok ${entry.name}`);
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
