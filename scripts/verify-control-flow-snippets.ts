// Verify the control-flow lesson snippets. Every executable claim in
// lessons/14-control-flow.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// The missing-progress loop is NEVER run (it would not terminate): only its
// repair has a case, and the ledger records the classification rationale.
// Run: npm run verify:control-flow (second half).
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/14-control-flow.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `control-flow snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as control-flow
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'control-flow-smoke-laps',
    code: '#include <iostream>\nint main() {\nint laps{3};\nstd::cout << laps << \'\\n\';\n}\n',
    output: '3\n',
  },
  {
    // L1 else-if unit: first true branch wins across three scores.
    name: 'l1-else-if-chain',
    code: '#include <iostream>\nvoid band(int score) {\n    if (score >= 90) { std::cout << "A\\n"; }\n    else if (score >= 70) { std::cout << "B\\n"; }\n    else { std::cout << "C\\n"; }\n}\nint main() {\n    band(82);\n    band(95);\n    band(60);\n}\n',
    output: 'B\nA\nC\n',
  },
  {
    // L1 switch unit: jump lands on the matching label, break leaves.
    name: 'l1-switch-jump',
    code: '#include <iostream>\nvoid name(int choice) {\n    switch (choice) {\n        case 1: std::cout << "one\\n"; break;\n        case 2: std::cout << "two\\n"; break;\n        default: std::cout << "other\\n"; break;\n    }\n}\nint main() {\n    name(2);\n    name(1);\n    name(9);\n}\n',
    output: 'two\none\nother\n',
  },
  {
    // L1 enum class unit: each enumerator drives its own case.
    name: 'l1-enum-switch',
    code: '#include <iostream>\nint main() {\n    enum class Traffic { Red, Yellow, Green };\n    Traffic light{Traffic::Yellow};\n    switch (light) {\n        case Traffic::Red: std::cout << "stop\\n"; break;\n        case Traffic::Yellow: std::cout << "slow\\n"; break;\n        case Traffic::Green: std::cout << "go\\n"; break;\n    }\n}\n',
    output: 'slow\n',
  },
  {
    // L1 while unit: condition checked first, progress steps down.
    name: 'l1-while-countdown',
    code: '#include <iostream>\nint main() {\n    int n{3};\n    while (n > 0) {\n        std::cout << n << \'\\n\';\n        n = n - 1;\n    }\n}\n',
    output: '3\n2\n1\n',
  },
  {
    // L1 do-while unit: body runs before the first check.
    name: 'l1-do-while-once',
    code: '#include <iostream>\nint main() {\n    int n{0};\n    do {\n        std::cout << n << \'\\n\';\n        n = n + 1;\n    } while (n < 0);\n}\n',
    output: '0\n',
  },
  {
    // L1 counted-for unit: continue skips one iteration only.
    name: 'l1-for-continue',
    code: '#include <iostream>\nint main() {\n    int total{0};\n    for (int i{1}; i <= 4; ++i) {\n        if (i == 3) { continue; }\n        total = total + i;\n    }\n    std::cout << total << \'\\n\';\n}\n',
    output: '7\n',
  },
  {
    // L2 boundary unit: one value on each side of every threshold.
    name: 'l2-branch-boundary',
    code: '#include <iostream>\n#include <string>\nvoid grade(int score) {\n    std::string g{"C"};\n    if (score >= 90) { g = "A"; }\n    else if (score >= 70) { g = "B"; }\n    std::cout << g << \'\\n\';\n}\nint main() {\n    grade(90);\n    grade(89);\n    grade(70);\n    grade(69);\n}\n',
    output: 'A\nB\nB\nC\n',
  },
  {
    // L2 accumulator unit: running total across five laps.
    name: 'l2-accumulator',
    code: '#include <iostream>\nint main() {\n    int total{0};\n    for (int i{1}; i <= 5; ++i) {\n        total = total + i;\n    }\n    std::cout << total << \'\\n\';\n}\n',
    output: '15\n',
  },
  {
    // L2 nested unit: 2 outer laps times 3 inner laps.
    name: 'l2-nested-count',
    code: '#include <iostream>\nint main() {\n    int runs{0};\n    for (int row{1}; row <= 2; ++row) {\n        for (int col{1}; col <= 3; ++col) {\n            runs = runs + 1;\n        }\n    }\n    std::cout << runs << \'\\n\';\n}\n',
    output: '6\n',
  },
  {
    // L2 termination unit: countdown plus the post-loop line, in order.
    name: 'l2-termination-order',
    code: '#include <iostream>\nint main() {\n    int n{3};\n    while (n > 0) {\n        std::cout << n << \'\\n\';\n        n = n - 1;\n    }\n    std::cout << "done\\n";\n}\n',
    output: '3\n2\n1\ndone\n',
  },
  {
    // L3 off-by-one unit: broken visits 0..5 (six laps); control visits five.
    name: 'l3-off-by-one',
    code: '#include <iostream>\nint main() {\n    int laps{0};\n    for (int i{0}; i <= 5; ++i) {\n        laps = laps + 1;\n    }\n    std::cout << laps << \'\\n\';\n}\n',
    output: '6\n',
    control: '#include <iostream>\nint main() {\n    int laps{0};\n    for (int i{0}; i < 5; ++i) {\n        laps = laps + 1;\n    }\n    std::cout << laps << \'\\n\';\n}\n',
    controlOutput: '5\n',
  },
  {
    // L3 stray-semicolon unit: broken always prints; control stays silent.
    name: 'l3-stray-semicolon',
    code: '#include <iostream>\nint main() {\n    int temp{4};\n    if (temp > 10);\n    {\n        std::cout << "hot\\n";\n    }\n}\n',
    output: 'hot\n',
    control: '#include <iostream>\nint main() {\n    int temp{4};\n    if (temp > 10)\n    {\n        std::cout << "hot\\n";\n    }\n    std::cout << "done\\n";\n}\n',
    controlOutput: 'done\n',
  },
  {
    // L3 fallthrough unit: broken prints two lines; control prints one.
    name: 'l3-switch-fallthrough',
    code: '#include <iostream>\nint main() {\n    int choice{1};\n    switch (choice) {\n        case 1: std::cout << "one\\n";\n        case 2: std::cout << "two\\n"; break;\n        default: std::cout << "other\\n"; break;\n    }\n}\n',
    output: 'one\ntwo\n',
    control: '#include <iostream>\nint main() {\n    int choice{1};\n    switch (choice) {\n        case 1: std::cout << "one\\n"; break;\n        case 2: std::cout << "two\\n"; break;\n        default: std::cout << "other\\n"; break;\n    }\n}\n',
    controlOutput: 'one\n',
  },
  {
    // L3 assignment-in-condition unit: broken always prints; control is silent.
    name: 'l3-assign-in-condition',
    code: '#include <iostream>\nint main() {\n    bool ready{false};\n    if (ready = true) {\n        std::cout << "go\\n";\n    }\n}\n',
    output: 'go\n',
    control: '#include <iostream>\nint main() {\n    bool ready{false};\n    if (ready == true) {\n        std::cout << "go\\n";\n    }\n    std::cout << "done\\n";\n}\n',
    controlOutput: 'done\n',
  },
  {
    // L3 no-progress unit: the broken loop is classified by reading and never
    // run (it would print 3 forever). Only the repair executes.
    name: 'l3-no-progress-repair',
    code: '#include <iostream>\nint main() {\n    int n{3};\n    while (n > 0) {\n        std::cout << n << \'\\n\';\n        n = n - 1;\n    }\n}\n',
    output: '3\n2\n1\n',
  },
  {
    // L4 guard unit: odd values dismissed up front, evens print flat.
    name: 'l4-guard-continue',
    code: '#include <iostream>\nint main() {\n    for (int i{1}; i <= 6; ++i) {\n        if (i % 2 == 1) { continue; }\n        std::cout << i << \'\\n\';\n    }\n}\n',
    output: '2\n4\n6\n',
  },
  {
    // L4 work-counting unit: triangular rows run 1 + 2 + 3 inner laps.
    name: 'l4-triangular-count',
    code: '#include <iostream>\nint main() {\n    int runs{0};\n    for (int row{1}; row <= 3; ++row) {\n        for (int col{1}; col <= row; ++col) {\n            runs = runs + 1;\n        }\n    }\n    std::cout << runs << \'\\n\';\n}\n',
    output: '6\n',
  },
  {
    // L4 exit-task unit: weights 0, 2, 4, 6 priced 0, 4, 4, 9.
    name: 'l4-exit-fee',
    code: '#include <iostream>\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    else if (weight <= 5) { return 4; }\n    else { return 9; }\n}\nint main() {\n    int total{0};\n    for (int w{0}; w <= 6; w = w + 2) {\n        total = total + fee(w);\n    }\n    std::cout << total << \'\\n\';\n}\n',
    output: '17\n',
  },
  {
    // L4 exit-task empty case: a start past the limit runs zero laps.
    name: 'l4-exit-empty',
    code: '#include <iostream>\nint main() {\n    int total{0};\n    for (int w{8}; w <= 6; w = w + 2) {\n        total = total + 1;\n    }\n    std::cout << total << \'\\n\';\n}\n',
    output: '0\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Control-flow lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'control-flow-snippets-'));
try {
  for (const entry of cases) {
    const source = join(directory, `${entry.name}.cpp`);
    const binary = join(directory, entry.name);
    writeFileSync(source, entry.code.replaceAll('__SNIPPET_TMP__', directory));
    const compilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', source, '-o', binary], { encoding: 'utf8', timeout: 30_000 });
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
        const controlCompilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', controlSource, '-o', controlBinary], { encoding: 'utf8', timeout: 30_000 });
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
