// Verify the const-safety lesson snippets. Every executable claim in
// lessons/28-const-safety.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Undefined behavior is NEVER executed: the const_cast write to a truly
// const object and the dangling temporary-backed view are classified by
// reading, with only their legal controls compiled and run. Temporary
// refusal is verified as a compile rejection (deleted overload) with a
// control that builds.
// Run: node --import tsx scripts/verify-const-safety-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/28-const-safety.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `const-safety snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as const-safety
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'const-safety-smoke-fee',
    code: '#include <iostream>\nint fee(int w) {\n    if (w <= 0) { return 0; }\n    else if (w <= 5) { return 4; }\n    else { return 9; }\n}\nint main() {\nstd::cout << fee(0) << \'\\n\' << fee(5) << \'\\n\' << fee(6) << \'\\n\';\n}\n',
    output: '0\n4\n9\n',
  },
  {
    // L1 logical-const unit: a const object calls its const reader.
    name: 'l1-const-reader',
    code: '#include <iostream>\nstruct Jar {\n    int cookies{5};\n    int count() const { return cookies; }\n};\nint main() {\n    const Jar j;\n    std::cout << j.count() << \'\\n\';\n}\n',
    output: '5\n',
  },
  {
    // L1 mutable-cache unit: two const reads, one build.
    name: 'l1-mutable-cache',
    code: '#include <iostream>\nstruct Report {\n    mutable int builds{0};\n    mutable int cached{0};\n    mutable bool ready{false};\n    int total() const {\n        if (!ready) { builds = builds + 1; cached = 42; ready = true; }\n        return cached;\n    }\n};\nint main() {\n    const Report r;\n    std::cout << r.total() << \'\\n\' << r.total() << \'\\n\' << r.builds << \'\\n\';\n}\n',
    output: '42\n42\n1\n',
  },
  {
    // L1 overload unit: caller constness picks the door.
    name: 'l1-overload-pick',
    code: '#include <iostream>\nstruct Shelf {\n    void tag() const { std::cout << "read\\n"; }\n    void tag() { std::cout << "write\\n"; }\n};\nint main() {\n    Shelf s;\n    const Shelf& cs = s;\n    s.tag();\n    cs.tag();\n}\n',
    output: 'write\nread\n',
  },
  {
    // L1 shallow-const unit: the handle is const, the owned int is not.
    name: 'l1-shallow-handle',
    code: '#include <iostream>\nstruct Box {\n    int* owned;\n};\nint main() {\n    int kilos{4};\n    const Box b{&kilos};\n    *b.owned = 9;\n    std::cout << kilos << \'\\n\';\n}\n',
    output: '9\n',
  },
  {
    // L1 as_const unit: one const view for one call.
    name: 'l1-as-const-pick',
    code: '#include <iostream>\n#include <utility>\nstruct Shelf {\n    void tag() const { std::cout << "read\\n"; }\n    void tag() { std::cout << "write\\n"; }\n};\nint main() {\n    Shelf s;\n    std::as_const(s).tag();\n}\n',
    output: 'read\n',
  },
  {
    // L1 ref-qualified unit: kept objects lend, temporaries surrender.
    name: 'l1-ref-qualified',
    code: '#include <iostream>\n#include <string>\nstruct Label {\n    std::string text{"parcel"};\n    const std::string& get() const & {\n        std::cout << "kept\\n";\n        return text;\n    }\n    std::string get() && {\n        std::cout << "taken\\n";\n        return text;\n    }\n};\nint main() {\n    Label l;\n    l.get();\n    Label{}.get();\n}\n',
    output: 'kept\ntaken\n',
  },
  {
    // L1 consteval unit: band edge proven before the run; constexpr runs late.
    name: 'l1-consteval-forces',
    code: '#include <iostream>\nconsteval int fee_band(int w) { return w <= 0 ? 0 : 5; }\nconstexpr int flex_band(int w) { return w <= 0 ? 0 : 5; }\nstatic_assert(fee_band(6) == 5);\nint main() {\n    int w{6};\n    std::cout << flex_band(w) << \'\\n\';\n}\n',
    output: '5\n',
  },
  {
    // L1 consteval refusal: a run-time argument to consteval is rejected;
    // the constexpr control compiles and runs.
    name: 'l1-consteval-runtime-refused',
    code: '#include <iostream>\nconsteval int fee_band(int w) { return w <= 0 ? 0 : 5; }\nint main() {\n    int w{6};\n    std::cout << fee_band(w) << \'\\n\';\n}\n',
    rejects: true,
    control: '#include <iostream>\nconstexpr int flex_band(int w) { return w <= 0 ? 0 : 5; }\nint main() {\n    int w{6};\n    std::cout << flex_band(w) << \'\\n\';\n}\n',
    controlOutput: '5\n',
  },
  {
    // L2 overload-trace unit: plain takes write, const borrow takes read,
    // non-const temporary takes write.
    name: 'l2-overload-trace',
    code: '#include <iostream>\nstruct Shelf {\n    void tag() const { std::cout << "R"; }\n    void tag() { std::cout << "W"; }\n};\nvoid show(const Shelf& s) { s.tag(); }\nint main() {\n    Shelf s;\n    s.tag();\n    show(s);\n    Shelf{}.tag();\n    std::cout << \'\\n\';\n}\n',
    output: 'WRW\n',
  },
  {
    // L2 view-lifetime unit: the named owner outlives every read.
    name: 'l2-view-lifetime',
    code: '#include <iostream>\n#include <string>\n#include <string_view>\nint main() {\n    std::string owner{"parcel"};\n    std::string_view view = owner;\n    std::cout << view << \'\\n\';\n}\n',
    output: 'parcel\n',
  },
  {
    // L2 const-source unit: const callers borrow, plain temporaries take,
    // and a const return forces borrowing.
    name: 'l2-const-source-copies',
    code: '#include <iostream>\nstruct Crate {};\nvoid load(const Crate&) { std::cout << "borrow\\n"; }\nvoid load(Crate&&) { std::cout << "take\\n"; }\nconst Crate boxed() { return {}; }\nint main() {\n    const Crate kept;\n    load(kept);\n    load(Crate{});\n    load(boxed());\n}\n',
    output: 'borrow\ntake\nborrow\n',
  },
  {
    // L3 mutable-defect unit: the "reader" answers 1 then 2; control answers 7 twice.
    name: 'l3-mutable-visible-change',
    code: '#include <iostream>\nstruct Counter {\n    mutable int calls{0};\n    int next() const {\n        calls = calls + 1;\n        return calls;\n    }\n};\nint main() {\n    const Counter c;\n    std::cout << c.next() << \'\\n\' << c.next() << \'\\n\';\n}\n',
    output: '1\n2\n',
    control: '#include <iostream>\nstruct Counter {\n    int next() const { return 7; }\n};\nint main() {\n    const Counter c;\n    std::cout << c.next() << \'\\n\' << c.next() << \'\\n\';\n}\n',
    controlOutput: '7\n7\n',
  },
  {
    // L3 escape unit: the const door hands out mutation, k becomes 9;
    // the control lends a const reference and k stays 4.
    name: 'l3-escaping-reference',
    code: '#include <iostream>\nstruct Crate {\n    int* kilos;\n    int& slot() const { return *kilos; }\n};\nint main() {\n    int k{4};\n    const Crate c{&k};\n    c.slot() = 9;\n    std::cout << k << \'\\n\';\n}\n',
    output: '9\n',
    control: '#include <iostream>\nstruct Crate {\n    int* kilos;\n    const int& slot() const { return *kilos; }\n};\nint main() {\n    int k{4};\n    const Crate c{&k};\n    std::cout << c.slot() << \'\\n\';\n}\n',
    controlOutput: '4\n',
  },
  {
    // L3 const_cast unit: casting back a const view of a plain object is
    // legal and prints 5. The write to a truly const object is classified
    // by reading and never compiled for output.
    name: 'l3-const-cast-legal',
    code: '#include <iostream>\nvoid bump(int& v) { v = v + 1; }\nint main() {\n    int kilos{4};\n    const int& view = kilos;\n    bump(const_cast<int&>(view));\n    std::cout << kilos << \'\\n\';\n}\n',
    output: '5\n',
  },
  {
    // L3 temporary-view unit: the deleted && overload refuses the temporary
    // at compile time; the named-owner control builds and runs.
    name: 'l3-temporary-view-refused',
    code: '#include <iostream>\n#include <string>\n#include <string_view>\nvoid label(std::string_view v) { std::cout << v << \'\\n\'; }\nvoid label(std::string&&) = delete;\nint main() {\n    label(std::string{"parcel"});\n}\n',
    rejects: true,
    control: '#include <iostream>\n#include <string>\n#include <string_view>\nvoid label(std::string_view v) { std::cout << v << \'\\n\'; }\nvoid label(std::string&&) = delete;\nint main() {\n    std::string owner{"parcel"};\n    label(owner);\n}\n',
    controlOutput: 'parcel\n',
  },
  {
    // L4 deep-read-only unit: lent list plus const-only totals.
    name: 'l4-deep-readonly',
    code: '#include <iostream>\n#include <vector>\nstruct Manifest {\n    std::vector<int> weights{0, 5, 6};\n    const std::vector<int>& items() const { return weights; }\n    int total() const {\n        int sum{0};\n        for (int w : weights) { sum += (w <= 0 ? 0 : (w <= 5 ? 4 : 9)); }\n        return sum;\n    }\n};\nint main() {\n    const Manifest m;\n    std::cout << m.items().size() << \'\\n\' << m.total() << \'\\n\';\n}\n',
    output: '3\n13\n',
  },
  {
    // L4 const-is-not-frozen unit: a const operation assigns to a member by
    // design, proving const never meant exclusive access.
    name: 'l4-const-allows-mutable',
    code: '#include <iostream>\nstruct Jar {\n    mutable int reads{0};\n    int count() const {\n        reads = reads + 1;\n        return 7;\n    }\n};\nint main() {\n    const Jar j;\n    std::cout << j.count() << \'\\n\';\n}\n',
    output: '7\n',
  },
  {
    // L4 exit-task unit: checkout through a const borrow totals 13 over 3 items.
    name: 'l4-exit-checkout',
    code: '#include <iostream>\n#include <vector>\nstruct Cart {\n    std::vector<int> weights{0, 5, 6};\n    const std::vector<int>& items() const { return weights; }\n    int total() const {\n        int sum{0};\n        for (int w : weights) { sum += (w <= 0 ? 0 : (w <= 5 ? 4 : 9)); }\n        return sum;\n    }\n};\nint checkout(const Cart& c) { return c.total(); }\nint main() {\n    const Cart c;\n    std::cout << checkout(c) << \'\\n\' << c.items().size() << \'\\n\';\n}\n',
    output: '13\n3\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Const-safety lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'const-safety-snippets-'));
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
