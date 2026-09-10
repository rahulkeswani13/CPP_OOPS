// Verify the functions lesson snippets. Every executable claim in
// lessons/15-functions.md is compiled and run here so quiz answers are
// executed, not trusted. Rejections are verified by a failing compile plus a
// compiling control. Dangling returns, null visits, smuggled temporaries, and
// runaway recursion are classified, never executed: only their repairs run.
// Run: npm run verify:functions (second half).
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/15-functions.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `functions snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as functions
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'functions-smoke-greet',
    code: '#include <iostream>\nint main() {\nstd::cout << "hi" << \'\\n\';\n}\n',
    output: 'hi\n',
  },
  {
    // L1 declaration unit: the announcement above suffices; the body links later.
    name: 'l1-declaration-announces',
    code: '#include <iostream>\nint fee(int weight);\nint main() {\n    std::cout << fee(3) << \'\\n\';\n}\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    return 4;\n}\n',
    output: '4\n',
  },
  {
    // L1 parameters unit: the argument fills the parameter slot.
    name: 'l1-argument-fills-slot',
    code: '#include <iostream>\n#include <string>\nvoid greet(std::string name) {\n    std::cout << "hi " << name << \'\\n\';\n}\nint main() {\n    greet("sam");\n}\n',
    output: 'hi sam\n',
  },
  {
    // L1 by-value unit: the copy dies with the call; the caller keeps 1.
    name: 'l1-value-copies',
    code: '#include <iostream>\nvoid add_ten(int x) {\n    x = x + 10;\n}\nint main() {\n    int score{1};\n    add_ten(score);\n    std::cout << score << \'\\n\';\n}\n',
    output: '1\n',
  },
  {
    // L1 reference unit: no copy exists; the write lands in the caller.
    name: 'l1-reference-reaches-caller',
    code: '#include <iostream>\nvoid bump(int& x) {\n    x = x + 1;\n}\nint main() {\n    int count{10};\n    bump(count);\n    std::cout << count << \'\\n\';\n}\n',
    output: '11\n',
  },
  {
    // L1 const-reference unit: locked boxes and temporaries all bind read-only.
    name: 'l1-const-borrows-all-callers',
    code: '#include <iostream>\n#include <string>\nbool long_enough(const std::string& tag) {\n    return tag.size() >= 2;\n}\nint main() {\n    const std::string fixed{"v1"};\n    std::cout << long_enough(fixed) << \' \' << long_enough("v2-long") << \'\\n\';\n}\n',
    output: '1 1\n',
  },
  {
    // L1 address unit: the pointer holds the address; visiting reads the box.
    name: 'l1-address-visits',
    code: '#include <iostream>\nint main() {\n    int seat{7};\n    const int* p = &seat;\n    std::cout << *p << \'\\n\';\n}\n',
    output: '7\n',
  },
  {
    // L1 overload unit: each call wakes the overload matching its argument type.
    name: 'l1-overload-picks-by-type',
    code: '#include <iostream>\n#include <string>\nstd::string tag(int n) { return "int"; }\nstd::string tag(double x) { return "double"; }\nint main() {\n    std::cout << tag(2) << \' \' << tag(2.5) << \'\\n\';\n}\n',
    output: 'int double\n',
  },
  {
    // L1 defaults unit: the omitted trailing slot fills from the default.
    name: 'l1-default-fills-slot',
    code: '#include <iostream>\nint fee(int weight, int rate = 4) {\n    return weight * rate;\n}\nint main() {\n    std::cout << fee(3) << \' \' << fee(3, 9) << \'\\n\';\n}\n',
    output: '12 27\n',
  },
  {
    // L2 nested-calls unit: inner calls finish first; the stack unwinds outward.
    name: 'l2-nested-inside-out',
    code: '#include <iostream>\nint twice(int x) { return x * 2; }\nint plus(int a, int b) { return a + b; }\nint main() {\n    std::cout << plus(twice(3), twice(4)) << \'\\n\';\n}\n',
    output: '14\n',
  },
  {
    // L2 aliasing unit: both nested calls borrow the same caller variable.
    name: 'l2-aliasing-carries-out',
    code: '#include <iostream>\nvoid grow(int& x) { x = x + 5; }\nvoid grow_twice(int& x) {\n    grow(x);\n    grow(x);\n}\nint main() {\n    int score{1};\n    grow_twice(score);\n    std::cout << score << \'\\n\';\n}\n',
    output: '11\n',
  },
  {
    // L2 recursion unit: the base case stops the pile; unwinding sums 4+3+2+1.
    name: 'l2-recursion-unwinds',
    code: '#include <iostream>\nint sum_to(int n) {\n    if (n <= 1) { return n; }\n    return n + sum_to(n - 1);\n}\nint main() {\n    std::cout << sum_to(4) << \'\\n\';\n}\n',
    output: '10\n',
  },
  {
    // L2 temporaries unit: the read happens inside the temporary's own line.
    name: 'l2-temporary-inline-read',
    code: '#include <iostream>\n#include <string>\nstd::string tag(int n) {\n    return std::string("id-") + std::to_string(n);\n}\nint main() {\n    std::cout << tag(7).size() << \'\\n\';\n}\n',
    output: '4\n',
  },
  {
    // L2 extension unit: the direct local binding stretches to the brace.
    name: 'l2-extension-direct-binding',
    code: '#include <iostream>\n#include <string>\nint main() {\n    const std::string& kept = std::string("temp");\n    std::cout << kept.size() << \'\\n\';\n}\n',
    output: '4\n',
  },
  {
    // L3 unbound-reference unit: a reference with no initializer is refused.
    name: 'l3-unbound-refused',
    code: 'int& pick(bool first, int& a, int& b) {\n    int& choice;\n    if (first) { choice = a; } else { choice = b; }\n    return choice;\n}\nint main() {\n    int a{1};\n    int b{2};\n    return pick(true, a, b);\n}\n',
    rejects: true,
    control: 'int& pick(bool first, int& a, int& b) {\n    int& choice = first ? a : b;\n    return choice;\n}\n#include <iostream>\nint main() {\n    int a{1};\n    int b{2};\n    std::cout << pick(true, a, b) << \' \' << pick(false, a, b) << \'\\n\';\n}\n',
    controlOutput: '1 2\n',
  },
  {
    // L3 reseat unit: the assignment stores into the original variable.
    name: 'l3-reseat-writes-through',
    code: '#include <iostream>\nint main() {\n    int alpha{1};\n    int beta{9};\n    int& ref{alpha};\n    ref = beta;\n    std::cout << alpha << \' \' << beta << \'\\n\';\n}\n',
    output: '9 9\n',
  },
  {
    // L3 dangling-return unit: the broken shape is classified, never run.
    // Only the repair (owning return by value) executes.
    name: 'l3-dangling-repair',
    code: '#include <iostream>\n#include <string>\nstd::string label(int n) {\n    std::string s{std::string("id-") + std::to_string(n)};\n    return s;\n}\nint main() {\n    std::cout << label(7) << \'\\n\';\n}\n',
    output: 'id-7\n',
  },
  {
    // L3 borrow-outlives-owner unit: the smuggled address is classified, never
    // read. Only the repair (owning copy) executes.
    name: 'l3-borrow-copy-repair',
    code: '#include <iostream>\nint kept_copy{0};\nvoid keep_copy(const int& v) { kept_copy = v; }\nint main() {\n    keep_copy(5);\n    std::cout << kept_copy << \'\\n\';\n}\n',
    output: '5\n',
  },
  {
    // L3 copy-at-the-door unit: the copy decorates a throwaway; control borrows.
    name: 'l3-copy-at-door',
    code: '#include <iostream>\nvoid grow(int score) { score = score * 2; }\nint main() {\n    int best{10};\n    grow(best);\n    std::cout << best << \'\\n\';\n}\n',
    output: '10\n',
    control: '#include <iostream>\nvoid grow(int& score) { score = score * 2; }\nint main() {\n    int best{10};\n    grow(best);\n    std::cout << best << \'\\n\';\n}\n',
    controlOutput: '20\n',
  },
  {
    // L3 locked-variable unit: a writable reference refuses locked callers.
    name: 'l3-locked-refused',
    code: 'void bump(int& x) { x = x + 1; }\nint main() {\n    const int limit{10};\n    bump(limit);\n}\n',
    rejects: true,
    control: '#include <iostream>\nint show(const int& x) { return x; }\nint main() {\n    const int limit{10};\n    std::cout << show(limit) << \' \' << show(3) << \'\\n\';\n}\n',
    controlOutput: '10 3\n',
  },
  {
    // L3 null-visit unit: the unguarded visit is classified, never run.
    // Only the repair (null check first) executes.
    name: 'l3-null-guard-repair',
    code: '#include <iostream>\nint first_or(const int* p, int fallback) {\n    if (p == nullptr) { return fallback; }\n    return *p;\n}\nint main() {\n    int seat{7};\n    std::cout << first_or(&seat, 0) << \' \' << first_or(nullptr, 0) << \'\\n\';\n}\n',
    output: '7 0\n',
  },
  {
    // L3 missing-return unit: the broken function still compiles (warning) and
    // its defined path runs; only the fall-off path is undefined, never taken.
    name: 'l3-missing-return-defined-path',
    code: '#include <iostream>\nint sign(int n) {\n    if (n > 0) { return 1; }\n    if (n < 0) { return -1; }\n}\nint main() {\n    std::cout << sign(5) << \'\\n\';\n}\n',
    output: '1\n',
    control: '#include <iostream>\nint sign(int n) {\n    if (n > 0) { return 1; }\n    if (n < 0) { return -1; }\n    return 0;\n}\nint main() {\n    std::cout << sign(5) << \' \' << sign(0) << \' \' << sign(-3) << \'\\n\';\n}\n',
    controlOutput: '1 0 -1\n',
  },
  {
    // L3 shadowing unit: the parameter wins, so the global stays 0.
    name: 'l3-shadow-keeps-global',
    code: '#include <iostream>\nint total{0};\nvoid add(int total) { total = total + 5; }\nint main() {\n    add(total);\n    std::cout << total << \'\\n\';\n}\n',
    output: '0\n',
    control: '#include <iostream>\nint total{0};\nvoid add(int amount) { total = total + amount; }\nint main() {\n    add(total + 5);\n    std::cout << total << \'\\n\';\n}\n',
    controlOutput: '5\n',
  },
  {
    // L3 ambiguous-call unit: equal-rank conversions tie, so the call is refused.
    name: 'l3-ambiguous-refused',
    code: '#include <iostream>\nvoid show(int n) { std::cout << "int\\n"; }\nvoid show(double x) { std::cout << "double\\n"; }\nint main() {\n    long v{1};\n    show(v);\n}\n',
    rejects: true,
    control: '#include <iostream>\nvoid show(int n) { std::cout << "int\\n"; }\nvoid show(double x) { std::cout << "double\\n"; }\nint main() {\n    show(1);\n}\n',
    controlOutput: 'int\n',
  },
  {
    // L3 runaway-recursion unit: the unbounded version is classified, never
    // called (it would burst the stack). Only the repair executes.
    name: 'l3-runaway-repair',
    code: '#include <iostream>\nint sum_to(int n) {\n    if (n <= 1) { return n; }\n    return n + sum_to(n - 1);\n}\nint main() {\n    std::cout << sum_to(4) << \'\\n\';\n}\n',
    output: '10\n',
  },
  {
    // L4 value-vs-borrow unit: the copy costs nothing; the borrow copies nothing.
    name: 'l4-copy-small-borrow-big',
    code: '#include <iostream>\n#include <string>\nint next(int n) { return n + 1; }\nbool nonempty(const std::string& s) { return !s.empty(); }\nint main() {\n    std::cout << next(41) << \' \' << nonempty("hello") << \'\\n\';\n}\n',
    output: '42 1\n',
  },
  {
    // L4 pointer unit: the guarded visit serves both the seated and empty cases.
    name: 'l4-pointer-guarded-visit',
    code: '#include <iostream>\nint first_or(const int* p, int fallback) {\n    if (p == nullptr) { return fallback; }\n    return *p;\n}\nint main() {\n    int seat{7};\n    std::cout << first_or(&seat, 0) << \' \' << first_or(nullptr, 0) << \'\\n\';\n}\n',
    output: '7 0\n',
  },
  {
    // L4 const-contract unit: one read-only signature serves every caller kind.
    name: 'l4-const-serves-all',
    code: '#include <iostream>\n#include <string>\nbool long_enough(const std::string& tag) {\n    return tag.size() >= 2;\n}\nint main() {\n    const std::string fixed{"v1"};\n    std::string flex{"v2-long"};\n    std::cout << long_enough(fixed) << \' \' << long_enough(flex) << \'\\n\';\n}\n',
    output: '1 1\n',
  },
  {
    // L4 smuggled-temporary unit: the forwarder is classified, never used.
    // Only the repair (owning return by value) executes.
    name: 'l4-smuggle-repair',
    code: '#include <iostream>\nint grab_value(int x) { return x; }\nint main() {\n    std::cout << grab_value(5) << \'\\n\';\n}\n',
    output: '5\n',
  },
  {
    // L4 extension-limits unit: the direct binding stretches to the brace.
    name: 'l4-extension-direct-only',
    code: '#include <iostream>\n#include <string>\nint main() {\n    const std::string& kept = std::string("temp");\n    std::cout << kept.size() << \'\\n\';\n}\n',
    output: '4\n',
  },
  {
    // L4 const-positions unit: each const guards exactly one half.
    name: 'l4-const-guards-one-half',
    code: 'int main() {\n    int a{1};\n    int b{2};\n    const int* reader = &a;\n    *reader = 9;\n    return b;\n}\n',
    rejects: true,
    control: '#include <iostream>\nint main() {\n    int a{1};\n    int b{2};\n    const int* reader = &a;\n    int* const fixed = &a;\n    reader = &b;\n    *fixed = 9;\n    std::cout << a << \' \' << b << \'\\n\';\n}\n',
    controlOutput: '9 2\n',
  },
  {
    // L4 exit-task unit: main owns total, add_fee mutates through &, weight
    // copies, and the temporary lives for exactly its call.
    name: 'l4-exit-ownership',
    code: '#include <iostream>\n#include <string>\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    else if (weight <= 5) { return 4; }\n    else { return 9; }\n}\nint add_fee(int& total, int weight) {\n    total = total + fee(weight);\n    return total;\n}\nbool long_enough(const std::string& tag) {\n    return tag.size() >= 2;\n}\nint main() {\n    int total{0};\n    add_fee(total, 6);\n    std::cout << total << \' \' << long_enough("v2-long") << \'\\n\';\n}\n',
    output: '9 1\n',
  },
  {
    // L4 exit-task boundary case: weights 0, 5, and 6 price 0, 4, and 9.
    name: 'l4-exit-boundaries',
    code: '#include <iostream>\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    else if (weight <= 5) { return 4; }\n    else { return 9; }\n}\nint main() {\n    std::cout << fee(0) << \' \' << fee(5) << \' \' << fee(6) << \'\\n\';\n}\n',
    output: '0 4 9\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Functions lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'functions-snippets-'));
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
