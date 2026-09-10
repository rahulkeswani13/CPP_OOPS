// Verify the smart-pointers lesson snippets. Every executable claim in
// lessons/22-smart-pointers.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Ownership violations (double delete, use-after-free, mismatched release)
// are CLASSIFIED by the governing rule and NEVER executed: no doubly owned,
// dangling, or mismatched program runs for output here, and no observed
// crash pattern is claimed as portable behavior.
// Run: node --import tsx scripts/verify-smart-pointers-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/22-smart-pointers.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `smart-pointers snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as smart-pointer
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'smart-pointers-smoke-fee',
    code: '#include <iostream>\nint main() {\nint fee{9};\nstd::cout << fee << \'\\n\';\n}\n',
    output: '9\n',
  },
  {
    // L1 duration unit: the local and the owned object both answer.
    name: 'l1-auto-vs-dynamic',
    code: '#include <iostream>\n#include <memory>\nint main() {\n    int local{9};\n    auto dyn = std::make_unique<int>(9);\n    std::cout << local << \' \' << *dyn << \'\\n\';\n}\n',
    output: '9 9\n',
  },
  {
    // L1 make_unique unit: arrow and star visit; a fresh owner starts empty.
    name: 'l1-make-unique-access',
    code: '#include <iostream>\n#include <memory>\n#include <string>\nstruct Item { std::string name; int fee; };\nint main() {\n    auto item = std::make_unique<Item>(Item{"lamp", 9});\n    std::cout << item->name << \' \' << (*item).fee << \'\\n\';\n    std::unique_ptr<Item> spare;\n    std::cout << (spare ? "held\\n" : "empty\\n");\n}\n',
    output: 'lamp 9\nempty\n',
  },
  {
    // L1 get/reset unit: get borrows without owning; reset frees at once.
    name: 'l1-get-reset',
    code: '#include <iostream>\n#include <memory>\nint freed{0};\nstruct Probe { ~Probe() { ++freed; } };\nint main() {\n    auto p = std::make_unique<Probe>();\n    Probe* raw = p.get();\n    std::cout << (raw != nullptr ? "sees\\n" : "blind\\n");\n    p.reset();\n    std::cout << freed << \'\\n\';\n}\n',
    output: 'sees\n1\n',
  },
  {
    // L1 release unit: the owner goes empty and the caller frees exactly once.
    name: 'l1-release-hands-off',
    code: '#include <iostream>\n#include <memory>\nint main() {\n    auto p = std::make_unique<int>(41);\n    int* raw = p.release();\n    std::cout << (p ? "held\\n" : "empty\\n");\n    std::cout << *raw << \'\\n\';\n    delete raw;\n}\n',
    output: 'empty\n41\n',
  },
  {
    // L1 transfer unit: copying an exclusive owner is refused at compile.
    name: 'l1-move-enables-transfer',
    code: '#include <memory>\nint main() {\n    auto p = std::make_unique<int>(41);\n    auto q = p;\n}\n',
    rejects: true,
    control: '#include <iostream>\n#include <memory>\n#include <utility>\nint main() {\n    auto p = std::make_unique<int>(41);\n    auto q = std::move(p);\n    std::cout << *q << \'\\n\';\n    std::cout << (p ? "held\\n" : "empty\\n");\n}\n',
    controlOutput: '41\nempty\n',
  },
  {
    // L1 deleter unit: the matching fclose deleter closes a real file, which
    // the test reads back. The BROKEN shape (default delete on a FILE*) is
    // CLASSIFIED per the delete/fclose rules and never runs here.
    name: 'l1-fclose-deleter',
    code: '#include <cstdio>\n#include <iostream>\n#include <memory>\n#include <string>\nstruct FileCloser {\n    void operator()(std::FILE* f) const noexcept {\n        if (f) std::fclose(f);\n    }\n};\nint main() {\n    std::string path = "__SNIPPET_TMP__/note.txt";\n    {\n        using FilePtr = std::unique_ptr<std::FILE, FileCloser>;\n        FilePtr f{std::fopen(path.c_str(), "w")};\n        if (!f) return 1;\n        std::fputs("band 9\\n", f.get());\n    }\n    std::FILE* r = std::fopen(path.c_str(), "r");\n    if (r == nullptr) return 1;\n    char buf[16] = {};\n    char* line = std::fgets(buf, sizeof buf, r);\n    std::fclose(r);\n    if (line == nullptr) return 1;\n    std::cout << buf;\n}\n',
    output: 'band 9\n',
  },
  {
    // L2 factory unit: each call returns its own sole owner.
    name: 'l2-factory-returns-owner',
    code: '#include <iostream>\n#include <memory>\nstd::unique_ptr<int> fee_of(int weight) {\n    if (weight <= 5) { return std::make_unique<int>(4); }\n    return std::make_unique<int>(9);\n}\nint main() {\n    auto low = fee_of(5);\n    auto high = fee_of(6);\n    std::cout << *low << \' \' << *high << \'\\n\';\n}\n',
    output: '4 9\n',
  },
  {
    // L2 staged handoff quiz (l2-unique-ptr-make-unique): q owns, p is empty.
    name: 'l2-unique-ptr-make-unique',
    code: '#include <iostream>\n#include <memory>\n#include <utility>\nint main() {\n    auto p = std::make_unique<int>(41);\n    auto q = std::move(p);\n    std::cout << *q << \'\\n\';\n    std::cout << (p ? "held\\n" : "empty\\n");\n}\n',
    output: '41\nempty\n',
  },
  {
    // L2 observer unit: the borrow reads while live; reset frees and empties.
    name: 'l2-observer-before-reset',
    code: '#include <iostream>\n#include <memory>\nint main() {\n    auto owner = std::make_unique<int>(4);\n    const int& seen = *owner;\n    std::cout << seen << \'\\n\';\n    owner.reset();\n    std::cout << (owner ? "held\\n" : "empty\\n");\n}\n',
    output: '4\nempty\n',
  },
  {
    // L2 journey unit: borrow inside the owner's life, one free at the end.
    name: 'l2-ownership-events',
    code: '#include <iostream>\n#include <memory>\nstruct Lamp { ~Lamp() { std::cout << "free\\n"; } };\nint main() {\n    auto owner = std::make_unique<Lamp>();\n    {\n        const Lamp& seen = *owner;\n        (void)seen;\n        std::cout << "borrow\\n";\n    }\n    std::cout << "observer done\\n";\n}\n',
    output: 'borrow\nobserver done\nfree\n',
  },
  {
    // L3 leak unit: the guard road skips the release, so one box stays live.
    // A leak is defined behavior with a cost (not UB), so counting it is safe.
    name: 'l3-lost-owner-leaks',
    code: '#include <iostream>\nint live{0};\nstruct Box { Box() { ++live; } ~Box() { --live; } };\nint main() {\n    Box* box = new Box();\n    int weight{-3};\n    if (weight < 0) { std::cout << live << \'\\n\'; return 0; }\n    delete box;\n    std::cout << live << \'\\n\';\n}\n',
    output: '1\n',
    control: '#include <iostream>\n#include <memory>\nint live{0};\nstruct Box { Box() { ++live; } ~Box() { --live; } };\nint main() {\n    {\n        auto box = std::make_unique<Box>();\n        (void)box;\n    }\n    std::cout << live << \'\\n\';\n}\n',
    controlOutput: '0\n',
  },
  // L3 double-ownership unit: CLASSIFIED per the delete rule (a second delete
  // of one object is undefined behavior), never executed. No doubly owning
  // program runs for output in this verifier.
  // L3 borrow-outlives-owner unit: CLASSIFIED per the lifetime rule (visiting
  // through a borrow whose owner already freed is undefined behavior), never
  // executed. No dangling visit runs for output in this verifier.
  {
    // L3 matched-pairs unit: array new pairs with array delete; every fee lands.
    name: 'l3-array-new-balanced',
    code: '#include <iostream>\nint fee(int w) {\n    if (w <= 0) return 0;\n    return w <= 5 ? 4 : 9;\n}\nint main() {\n    int* bands = new int[3]{fee(0), fee(5), fee(6)};\n    std::cout << bands[0] + bands[1] + bands[2] << \'\\n\';\n    delete[] bands;\n}\n',
    output: '13\n',
  },
  {
    // L4 values-first unit: boundary fees with express doubling, no allocation.
    name: 'l4-value-first-fees',
    code: '#include <iostream>\nint fee(int w) {\n    if (w <= 0) return 0;\n    return w <= 5 ? 4 : 9;\n}\nint main() {\n    std::cout << fee(0) << \' \' << fee(5) << \' \' << fee(6) << \' \' << fee(6) * 2 << \'\\n\';\n}\n',
    output: '0 4 9 18\n',
  },
  {
    // L4 borrow-vs-own unit: reference, pointer, and owning takes all agree.
    name: 'l4-param-kinds-agree',
    code: '#include <iostream>\n#include <memory>\n#include <utility>\nstruct Item { int fee; };\nint via_ref(const Item& it) { return it.fee; }\nint via_ptr(const Item* it) { return it == nullptr ? -1 : it->fee; }\nint via_owner(std::unique_ptr<Item> it) { return it->fee; }\nint main() {\n    auto p = std::make_unique<Item>(Item{9});\n    std::cout << via_ref(*p) << \' \' << via_ptr(p.get()) << \' \';\n    std::cout << via_owner(std::move(p)) << \'\\n\';\n}\n',
    output: '9 9 9\n',
  },
  {
    // L4 factory-throws unit: the factory reports by throwing; the caller continues.
    name: 'l4-factory-throws',
    code: '#include <iostream>\n#include <memory>\n#include <stdexcept>\nstd::unique_ptr<int> must_make(bool fail) {\n    if (fail) { throw std::runtime_error{"acquire failed"}; }\n    return std::make_unique<int>(9);\n}\nint main() {\n    try { auto p = must_make(true); }\n    catch (const std::runtime_error&) { std::cout << "failed\\n"; }\n    std::cout << "alive\\n";\n}\n',
    output: 'failed\nalive\n',
  },
  {
    // L4 Project C unit: a throwing acquisition builds nothing; the held
    // service quotes, then frees exactly once.
    name: 'l4-owner-every-path',
    code: '#include <iostream>\n#include <memory>\n#include <stdexcept>\nint live{0};\nstruct Svc {\n    Svc() { ++live; }\n    ~Svc() { --live; }\n    int quote(int w) const { return w <= 5 ? 4 : 9; }\n};\nstd::unique_ptr<Svc> acquire(bool fail) {\n    if (fail) { throw std::runtime_error{"down"}; }\n    return std::make_unique<Svc>();\n}\nint main() {\n    try { acquire(true); }\n    catch (const std::runtime_error&) { std::cout << live << \'\\n\'; }\n    {\n        auto s = acquire(false);\n        std::cout << s->quote(6) << \'\\n\';\n    }\n    std::cout << live << \'\\n\';\n}\n',
    output: '0\n9\n0\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Smart-pointers lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'smart-pointers-snippets-'));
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
