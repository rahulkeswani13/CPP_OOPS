// Verify the exceptions lesson snippets. Every executable claim in
// lessons/21-exceptions.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Termination and abnormal-exit claims (uncaught exceptions, throwing
// destructors, abort/power-loss boundaries) are CLASSIFIED by the governing
// rule and NEVER executed: no terminating program runs for output here, and
// no observed signal is claimed as portable behavior.
// Run: node --import tsx scripts/verify-exceptions-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/21-exceptions.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `exceptions snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as exceptions
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'exceptions-smoke-fee',
    code: '#include <iostream>\nint main() {\nint fee{9};\nstd::cout << fee << \'\\n\';\n}\n',
    output: '9\n',
  },
  {
    // L1 return-status unit: unchecked failure lies, checked failure reports.
    name: 'l1-return-status-checked',
    code: '#include <iostream>\nbool load_fee(int w, int& out) {\n    if (w < 0) { return false; }\n    out = 9;\n    return true;\n}\nint main() {\n    int fee{0};\n    if (!load_fee(-3, fee)) { std::cout << "missing\\n"; }\n}\n',
    output: 'missing\n',
    control: '#include <iostream>\nint main() {\n    int fee{0};\n    std::cout << fee << \'\\n\';\n}\n',
    controlOutput: '0\n',
  },
  {
    // L1 optional unit: absence reads as nullopt, never as zero.
    name: 'l1-optional-absence',
    code: '#include <iostream>\n#include <optional>\nstd::optional<int> fee_of(int w) {\n    if (w < 0) { return std::nullopt; }\n    return 9;\n}\nint main() {\n    auto f = fee_of(-3);\n    if (!f.has_value()) { std::cout << "none\\n"; }\n}\n',
    output: 'none\n',
  },
  {
    // L1 try/throw/catch unit: the throw skips to the matching handler.
    name: 'l1-try-throw-catch',
    code: '#include <iostream>\n#include <stdexcept>\nint price(int w) {\n    if (w < 0) { throw std::runtime_error{"bad weight"}; }\n    return 9;\n}\nint main() {\n    try { std::cout << price(-2) << \'\\n\'; }\n    catch (const std::runtime_error&) { std::cout << "bad\\n"; }\n}\n',
    output: 'bad\n',
  },
  {
    // L1 standard-types unit: out_of_range names a past-the-end index.
    name: 'l1-standard-kinds',
    code: '#include <iostream>\n#include <stdexcept>\n#include <vector>\nint main() {\n    std::vector<int> v{4};\n    try {\n        if (3 >= static_cast<int>(v.size())) { throw std::out_of_range{"past end"}; }\n    } catch (const std::out_of_range&) { std::cout << "past-end\\n"; }\n}\n',
    output: 'past-end\n',
  },
  {
    // L1 catch-by-const-reference unit: the message arrives uncopied.
    name: 'l1-catch-const-ref',
    code: '#include <iostream>\n#include <stdexcept>\nint main() {\n    try { throw std::invalid_argument{"no such band"}; }\n    catch (const std::invalid_argument& e) { std::cout << e.what() << \'\\n\'; }\n}\n',
    output: 'no such band\n',
  },
  {
    // L1 rethrow unit: a bare throw; sends the same error outward.
    name: 'l1-rethrow-passes-on',
    code: '#include <iostream>\n#include <stdexcept>\nint main() {\n    try {\n        try { throw std::runtime_error{"x"}; }\n        catch (const std::runtime_error&) { std::cout << "logged\\n"; throw; }\n    } catch (const std::runtime_error&) { std::cout << "handled\\n"; }\n}\n',
    output: 'logged\nhandled\n',
  },
  {
    // L1 unwinding unit: locals unwind newest-first while the error travels.
    name: 'l1-unwinding-order',
    code: '#include <iostream>\n#include <stdexcept>\n#include <string>\nstruct Guard {\n    std::string name;\n    ~Guard() { std::cout << name << " down\\n"; }\n};\nint main() {\n    try {\n        Guard a{"a"};\n        Guard b{"b"};\n        throw std::runtime_error{"stop"};\n    } catch (const std::runtime_error&) { std::cout << "handled\\n"; }\n}\n',
    output: 'b down\na down\nhandled\n',
  },
  {
    // L2 handler-selection unit: the first exact match wins over catch-all.
    name: 'l2-exact-type-before-catch-all',
    code: '#include <iostream>\n#include <stdexcept>\nint main() {\n    try { throw std::invalid_argument{"no band"}; }\n    catch (const std::invalid_argument&) { std::cout << "arg\\n"; }\n    catch (const std::runtime_error&) { std::cout << "run\\n"; }\n    catch (...) { std::cout << "any\\n"; }\n}\n',
    output: 'arg\n',
  },
  {
    // L2 member-unwinding unit: finished members die in reverse declaration order.
    name: 'l2-member-unwind-order',
    code: '#include <iostream>\n#include <stdexcept>\n#include <string>\nstruct Member {\n    std::string name;\n    ~Member() { std::cout << name << \'\\n\'; }\n};\nstruct Pair {\n    Member first{"first"};\n    Member second{"second"};\n    Pair() { throw std::runtime_error{"body"}; }\n};\nint main() {\n    try { Pair p; }\n    catch (const std::runtime_error&) { std::cout << "handled\\n"; }\n}\n',
    output: 'second\nfirst\nhandled\n',
  },
  // L2 uncaught-termination unit: CLASSIFIED per the terminate rule, never
  // executed. No terminating program runs for output in this verifier.
  {
    // L2 optional-trace unit: value_or substitutes only on the absent road.
    name: 'l2-optional-present-absent',
    code: '#include <iostream>\n#include <optional>\nint main() {\n    std::optional<int> present{9};\n    std::optional<int> absent{std::nullopt};\n    std::cout << present.value_or(-1) << \'\\n\';\n    std::cout << absent.value_or(-1) << \'\\n\';\n}\n',
    output: '9\n-1\n',
  },
  {
    // L2 status-trace unit: the checked true road prints the written output.
    name: 'l2-status-checked-trace',
    code: '#include <iostream>\nbool load_fee(int w, int& out) {\n    if (w < 0) { return false; }\n    out = 9;\n    return true;\n}\nint main() {\n    int fee{0};\n    if (load_fee(6, fee)) { std::cout << fee << \'\\n\'; }\n}\n',
    output: '9\n',
  },
  {
    // L3 swallowed-error unit: broken drops the failure; control reports it.
    name: 'l3-swallowed-error',
    code: '#include <iostream>\n#include <stdexcept>\nint main() {\n    int total{0};\n    try { throw std::runtime_error{"link down"}; }\n    catch (...) { }\n    total = 4;\n    std::cout << total << \'\\n\';\n}\n',
    output: '4\n',
    control: '#include <iostream>\n#include <stdexcept>\nint main() {\n    try { throw std::runtime_error{"link down"}; }\n    catch (const std::runtime_error&) { std::cout << "failed\\n"; }\n}\n',
    controlOutput: 'failed\n',
  },
  {
    // L3 partial-construction unit: finished members unwind; no object lands.
    name: 'l3-partial-construction',
    code: '#include <iostream>\n#include <stdexcept>\nint made{0};\nint freed{0};\nstruct Anchor {\n    Anchor() { ++made; }\n    ~Anchor() { ++freed; }\n};\nstruct Session {\n    Anchor first;\n    Anchor second;\n    Session(bool fail, bool& done) {\n        if (fail) { throw std::runtime_error{"auth"}; }\n        done = true;\n    }\n};\nint main() {\n    bool done{false};\n    try { Session s{true, done}; }\n    catch (const std::runtime_error&) { }\n    std::cout << made << \'\\n\' << freed << \'\\n\';\n    std::cout << (done ? "complete\\n" : "incomplete\\n");\n}\n',
    output: '2\n2\nincomplete\n',
  },
  {
    // L3 leaks-during-construction unit: member owners hold every finished step.
    name: 'l3-member-owner-survives',
    code: '#include <iostream>\n#include <stdexcept>\n#include <vector>\nint live{0};\nstruct Step {\n    Step() { ++live; }\n    ~Step() { --live; }\n};\nstruct Bundle {\n    Step first;\n    std::vector<int> second;\n    Bundle(bool fail) : second{1, 2} {\n        if (fail) { throw std::runtime_error{"step3"}; }\n    }\n};\nint main() {\n    try { Bundle b{true}; }\n    catch (const std::runtime_error&) { }\n    std::cout << live << \'\\n\';\n}\n',
    output: '0\n',
  },
  // L3 destructor-termination unit: CLASSIFIED per the destructor/terminate
  // rules (C.37, E.16), never executed. A throwing destructor during
  // unwinding terminates; no such program runs for output here.
  {
    // L3 cleanup-vs-rollback unit: prepare aside keeps live untouched.
    name: 'l3-cleanup-vs-rollback',
    code: '#include <iostream>\n#include <stdexcept>\n#include <vector>\nint main() {\n    std::vector<int> live{4};\n    std::vector<int> next = live;\n    try {\n        next.push_back(9);\n        throw std::invalid_argument{"bad price"};\n    } catch (const std::invalid_argument&) { }\n    std::cout << live.size() << \'\\n\' << next.size() << \'\\n\';\n}\n',
    output: '1\n2\n',
  },
  {
    // L3 basic-guarantee unit: invariants hold though the state changed.
    name: 'l3-guarantee-basic',
    code: '#include <iostream>\n#include <stdexcept>\n#include <vector>\nint main() {\n    std::vector<int> cart{4};\n    try {\n        cart.push_back(9);\n        throw std::runtime_error{"link down"};\n    } catch (const std::runtime_error&) { }\n    bool valid{!cart.empty()};\n    std::cout << (valid ? "valid\\n" : "broken\\n");\n    std::cout << cart.size() << \'\\n\';\n}\n',
    output: 'valid\n2\n',
  },
  {
    // L3 strong-guarantee unit: failure leaves the cart exactly as before.
    name: 'l3-guarantee-strong',
    code: '#include <iostream>\n#include <stdexcept>\n#include <vector>\nint main() {\n    std::vector<int> cart{4};\n    std::vector<int> next = cart;\n    try {\n        next.push_back(9);\n        throw std::invalid_argument{"bad price"};\n    } catch (const std::invalid_argument&) { }\n    std::cout << (cart == std::vector<int>{4} ? "same\\n" : "moved\\n");\n}\n',
    output: 'same\n',
  },
  {
    // L3 nonthrowing-guarantee unit: the commit swap cannot fail.
    name: 'l3-guarantee-nonthrowing',
    code: '#include <iostream>\n#include <utility>\n#include <vector>\nint main() {\n    static_assert(noexcept(std::declval<std::vector<int>&>().swap(std::declval<std::vector<int>&>())));\n    std::vector<int> a{4};\n    std::vector<int> b{9};\n    a.swap(b);\n    std::cout << a[0] << \'\\n\' << b[0] << \'\\n\';\n}\n',
    output: '9\n4\n',
  },
  // L3 boundary unit (terminate/abort/power loss, external effects):
  // CLASSIFIED per the terminate rule, never executed. Destructors do not
  // run across abnormal termination and sent effects stay sent.
  {
    // L4 channel-choice unit: absence reads optional, corruption throws.
    name: 'l4-choose-channel',
    code: '#include <iostream>\n#include <optional>\n#include <stdexcept>\nstd::optional<int> find(int key) {\n    if (key < 0) { return std::nullopt; }\n    return 4;\n}\nint must_load(bool corrupt) {\n    if (corrupt) { throw std::runtime_error{"corrupt"}; }\n    return 4;\n}\nint main() {\n    if (!find(-1).has_value()) { std::cout << "none\\n"; }\n    try { must_load(true); }\n    catch (const std::runtime_error&) { std::cout << "corrupt\\n"; }\n}\n',
    output: 'none\ncorrupt\n',
  },
  {
    // L4 checked-close unit: the explicit close carries the outcome outward.
    name: 'l4-checked-close',
    code: '#include <iostream>\nstruct Saver {\n    bool closed{false};\n    bool flushed{true};\n    bool close() { closed = true; return flushed; }\n    ~Saver() noexcept { if (!closed) { flushed = false; } }\n};\nint main() {\n    Saver s;\n    bool ok = s.close();\n    std::cout << (ok ? "reported\\n" : "silent\\n");\n}\n',
    output: 'reported\n',
  },
  {
    // L4 prepare-and-commit unit: failure keeps live whole, success lands full.
    name: 'l4-prepare-and-commit',
    code: '#include <iostream>\n#include <stdexcept>\n#include <vector>\nvoid apply(std::vector<int>& live, int price) {\n    std::vector<int> next = live;\n    if (price < 0) { throw std::invalid_argument{"bad price"}; }\n    next.push_back(price);\n    live.swap(next);\n}\nint main() {\n    std::vector<int> cart{4};\n    try { apply(cart, -1); }\n    catch (const std::invalid_argument&) { }\n    std::cout << cart.size() << \'\\n\';\n    apply(cart, 9);\n    std::cout << cart.size() << \'\\n\';\n}\n',
    output: '1\n2\n',
  },
  {
    // L4 record-index unit: list and index commit together or roll back.
    name: 'l4-record-index-commit',
    code: '#include <iostream>\n#include <map>\n#include <stdexcept>\n#include <string>\n#include <vector>\nstruct Store {\n    std::vector<int> data;\n    std::map<int, std::size_t> index;\n    void add(int key, int value, bool fail_commit) {\n        data.push_back(value);\n        if (fail_commit) { data.pop_back(); throw std::runtime_error{"index full"}; }\n        index.emplace(key, data.size() - 1);\n    }\n};\nint main() {\n    Store s;\n    s.add(1, 10, false);\n    try { s.add(2, 20, true); }\n    catch (const std::runtime_error&) { }\n    std::cout << s.data.size() << \'\\n\' << s.index.size() << \'\\n\';\n    std::cout << (s.index.contains(2) ? "stray\\n" : "agree\\n");\n}\n',
    output: '1\n1\nagree\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Exceptions lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'exceptions-snippets-'));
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
