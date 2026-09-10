// Verify the operators lesson snippets. Every executable claim in
// lessons/26-operators.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// The dangling-return function is NEVER run (using it would be undefined
// behavior under F.43): only its repair has a case, and this comment records
// the classification rationale. Compile-failure claims use rejects cases.
// Run: node --import tsx scripts/verify-operators-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/26-operators.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `operators snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as operators
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'operators-smoke-cents',
    code: '#include <iostream>\nint main() {\nint cents{400};\nstd::cout << cents << \'\\n\';\n}\n',
    output: '400\n',
  },
  {
    // L1 overload unit: a + b calls the free overload; the copy carries it.
    name: 'u1-plus-call',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nMoney operator+(Money l, const Money& r) { l += r; return l; }\nint main() {\n    Money a{400};\n    Money b{900};\n    Money c = a + b;\n    std::cout << c.cents() << \'\\n\' << a.cents() << \'\\n\';\n}\n',
    output: '1300\n400\n',
  },
  {
    // L1 placement unit: one free + serves a spelled-out value either side.
    name: 'u1-symmetric-sides',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nMoney operator+(Money l, const Money& r) { l += r; return l; }\nint main() {\n    Money m{400};\n    Money a = m + Money{50};\n    Money b = Money{200} + m;\n    std::cout << a.cents() << \'\\n\' << b.cents() << \'\\n\';\n}\n',
    output: '450\n600\n',
  },
  {
    // L1 stream unit: the friend printer formats dollars and two digits.
    name: 'u1-stream-print',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    friend std::ostream& operator<<(std::ostream& out, const Money& m);\nprivate:\n    long long cents_{0};\n};\nstd::ostream& operator<<(std::ostream& out, const Money& m) {\n    out << m.cents_ / 100 << \'.\';\n    const long long rest{m.cents_ % 100};\n    if (rest < 10) { out << \'0\'; }\n    return out << rest;\n}\nint main() {\n    std::cout << Money{400} << \'\\n\';\n}\n',
    output: '4.00\n',
  },
  {
    // L1 compound-core unit: derived + copies; the operands stand still.
    name: 'u1-compound-core',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nMoney operator+(Money l, const Money& r) { l += r; return l; }\nint main() {\n    Money a{400};\n    Money b{900};\n    Money c = a + b;\n    std::cout << c.cents() << \'\\n\' << a.cents() << \'\\n\';\n}\n',
    output: '1300\n400\n',
  },
  {
    // L2 chaining unit: groups right to left; the inner result feeds out.
    name: 'u2-chain-right',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money till{0};\n    Money fee{400};\n    Money tip{900};\n    till += fee += tip;\n    std::cout << fee.cents() << \'\\n\' << till.cents() << \'\\n\';\n}\n',
    output: '1300\n1300\n',
  },
  {
    // L2 explicit unit: copy-init refuses the explicit hop; braces accept.
    name: 'u2-explicit-reject',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money m = 200;\n    std::cout << m.cents() << \'\\n\';\n}\n',
    rejects: true,
    control: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money m{200};\n    std::cout << m.cents() << \'\\n\';\n}\n',
    controlOutput: '200\n',
  },
  {
    // L2 const-operands unit: borrowing + runs on const objects untouched.
    name: 'u2-const-add',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nMoney operator+(Money l, const Money& r) { l += r; return l; }\nint main() {\n    const Money rate{400};\n    const Money tip{900};\n    Money total = rate + tip;\n    std::cout << total.cents() << \'\\n\';\n}\n',
    output: '1300\n',
  },
  {
    // L2 const-mutation unit: accumulation needs a mutable owner; rejected.
    name: 'u2-const-accumulate-reject',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nint main() {\n    const Money rate{400};\n    rate += Money{100};\n    std::cout << rate.cents() << \'\\n\';\n}\n',
    rejects: true,
  },
  {
    // L3 surprising-mutation unit: broken mutates a (1300/1300); control is clean.
    name: 'u3-mutating-plus',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money operator+(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money a{400};\n    Money b = a + Money{900};\n    std::cout << b.cents() << \'\\n\' << a.cents() << \'\\n\';\n}\n',
    output: '1300\n1300\n',
    control: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nMoney operator+(Money l, const Money& r) { l += r; return l; }\nint main() {\n    Money a{400};\n    Money b = a + Money{900};\n    std::cout << b.cents() << \'\\n\' << a.cents() << \'\\n\';\n}\n',
    controlOutput: '1300\n400\n',
  },
  {
    // L3 dangling-return unit: the broken reference-returning version is
    // classified under F.43 by reading and never executed. Only the repair
    // (return by value) runs here.
    name: 'u3-dangling-repair',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nMoney operator+(Money l, const Money& r) { l += r; return l; }\nMoney faster_add(const Money& a, const Money& b) {\n    Money total = a + b;\n    return total;\n}\nint main() {\n    Money pay = faster_add(Money{400}, Money{900});\n    std::cout << pay.cents() << \'\\n\';\n}\n',
    output: '1300\n',
  },
  {
    // L3 asymmetric unit: member-only + rejects a left-side amount.
    name: 'u3-asymmetric-reject',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money operator+(const Money& o) const { return Money{cents_ + o.cents_}; }\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money m{400};\n    Money c = 200 + m;\n    std::cout << c.cents() << \'\\n\';\n}\n',
    rejects: true,
    control: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\nprivate:\n    long long cents_{0};\n};\nMoney operator+(Money l, const Money& r) { l += r; return l; }\nMoney operator+(long long c, Money r) { r += Money{c}; return r; }\nint main() {\n    Money m{400};\n    Money c = 200 + m;\n    std::cout << c.cents() << \'\\n\';\n}\n',
    controlOutput: '600\n',
  },
  {
    // L3 inconsistent-ordering unit: broken <=-as-< reports self-ordering.
    name: 'u3-inconsistent-order',
    code: '#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    bool operator==(const Money& o) const { return cents_ == o.cents_; }\n    bool operator<(const Money& o) const { return cents_ <= o.cents_; }\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money a{400};\n    std::cout << (a < a) << \'\\n\';\n}\n',
    output: '1\n',
    control: '#include <compare>\n#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    bool operator==(const Money&) const = default;\n    auto operator<=>(const Money&) const = default;\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money a{400};\n    std::cout << (a < a) << \'\\n\';\n}\n',
    controlOutput: '0\n',
  },
  {
    // L4 coherent-core unit: != is rewritten from the defaulted ==.
    name: 'u4-rewritten-not-equal',
    code: '#include <compare>\n#include <iostream>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    bool operator==(const Money&) const = default;\n    auto operator<=>(const Money&) const = default;\nprivate:\n    long long cents_{0};\n};\nint main() {\n    Money a{400};\n    Money b{900};\n    std::cout << (a != b) << \'\\n\' << (a != a) << \'\\n\';\n}\n',
    output: '1\n0\n',
  },
  {
    // L4 exit-task unit: weights 0, 2, 4, 6 price 0, 4, 4, 9 dollars.
    name: 'u4-exit-money-table',
    code: '#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    else if (weight <= 5) { return 4; }\n    else { return 9; }\n}\n}\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    Money& operator+=(const Money& o) { cents_ += o.cents_; return *this; }\n    friend std::ostream& operator<<(std::ostream& out, const Money& m);\nprivate:\n    long long cents_{0};\n};\nstd::ostream& operator<<(std::ostream& out, const Money& m) {\n    out << m.cents_ / 100 << \'.\';\n    const long long rest{m.cents_ % 100};\n    if (rest < 10) { out << \'0\'; }\n    return out << rest;\n}\nint main() {\n    Money total{0};\n    for (int w{0}; w <= 6; w = w + 2) {\n        total += Money{parcels::fee(w) * 100};\n    }\n    std::cout << total << \'\\n\';\n}\n',
    output: '17.00\n',
  },
  {
    // L4 exit-task consistency unit: the defaulted family sorts fee order.
    name: 'u4-exit-sorted-fees',
    code: '#include <algorithm>\n#include <compare>\n#include <iostream>\n#include <vector>\nclass Money {\npublic:\n    explicit Money(long long c = 0) : cents_{c} {}\n    long long cents() const { return cents_; }\n    bool operator==(const Money&) const = default;\n    auto operator<=>(const Money&) const = default;\nprivate:\n    long long cents_{0};\n};\nint main() {\n    std::vector<Money> table{Money{900}, Money{400}, Money{400}, Money{0}};\n    std::sort(table.begin(), table.end());\n    for (const Money& m : table) {\n        std::cout << m.cents() << \'\\n\';\n    }\n}\n',
    output: '0\n400\n400\n900\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Operators lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'operators-snippets-'));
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
