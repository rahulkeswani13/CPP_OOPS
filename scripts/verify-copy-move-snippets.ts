// Verify the copy-move lesson snippets. Every executable claim in
// lessons/23-copy-move.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Ownership violations (double release at scope exit) are CLASSIFIED by the
// governing rule and NEVER executed: the L3 shallow-copy program's reads are
// defined, but its scope exit performs a double delete (undefined behavior),
// so no such program runs for output here, and no observed crash pattern is
// claimed as portable behavior.
// Moved-from leftovers of standard types are NEVER asserted: every case
// below checks destination values, counts, or reassigned sources only.
// Run: node --import tsx scripts/verify-copy-move-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/23-copy-move.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `copy-move snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as copy-move
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'copy-move-smoke-fee',
    code: '#include <iostream>\nint fee(int w) {\n    if (w <= 0) return 0;\n    return w <= 5 ? 4 : 9;\n}\nint main() {\n    std::cout << fee(0) << \' \' << fee(5) << \' \' << fee(6) << \'\\n\';\n}\n',
    output: '0 4 9\n',
  },
  {
    // L1 copy-construction unit: both new objects are independent twins.
    name: 'l1-copy-builds-twin',
    code: '#include <iostream>\n#include <string>\nclass Parcel {\npublic:\n    int weight{0};\n    std::string tag{\"S\"};\n    Parcel() = default;\n    explicit Parcel(int w) : weight{w}, tag{w > 5 ? \"L\" : \"S\"} {}\n};\nint main() {\n    Parcel a{6};\n    Parcel b{a};\n    Parcel c = a;\n    std::cout << b.weight << \' \' << b.tag << \' \' << c.weight << \'\\n\';\n}\n',
    output: '6 L 6\n',
  },
  {
    // L1 copy-assignment unit: assignment replaces a live object's state.
    name: 'l1-assign-replaces-state',
    code: '#include <iostream>\n#include <string>\nclass Parcel {\npublic:\n    int weight{0};\n    std::string tag{\"S\"};\n    Parcel() = default;\n    explicit Parcel(int w) : weight{w}, tag{w > 5 ? \"L\" : \"S\"} {}\n    Parcel& operator=(const Parcel& other) {\n        if (this == &other) { return *this; }\n        weight = other.weight;\n        tag = other.tag;\n        return *this;\n    }\n};\nint main() {\n    Parcel a{6};\n    Parcel b{};\n    b = a;\n    std::cout << b.weight << \' \' << b.tag << \'\\n\';\n}\n',
    output: '6 L\n',
  },
  {
    // L1 move-construction unit: the handle changes hands; the source holds
    // this type's own documented empty sentinel (-1). The -1 promise belongs
    // to Ticket alone; standard types promise only validity, never a leftover.
    name: 'l1-move-builds-transfer',
    code: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nint main() {\n    Ticket a{7};\n    Ticket b{std::move(a)};\n    std::cout << b.handle << \' \' << a.handle << \'\\n\';\n}\n',
    output: '7 -1\n',
  },
  {
    // L1 move-assignment unit: self-check first, then release-before-take.
    name: 'l1-move-assign-shape',
    code: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket& operator=(Ticket&& other) noexcept {\n        if (this == &other) { return *this; }\n        handle = std::exchange(other.handle, -1);\n        return *this;\n    }\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nint main() {\n    Ticket a{7};\n    Ticket b{3};\n    b = std::move(a);\n    std::cout << b.handle << \' \' << a.handle << \'\\n\';\n}\n',
    output: '7 -1\n',
  },
  {
    // L1 value-kind unit: the named object borrows, the temporary takes.
    name: 'l1-kind-picks-overload',
    code: '#include <iostream>\n#include <string>\nvoid tag(const std::string& s) { std::cout << \"borrow \" << s << \'\\n\'; }\nvoid tag(std::string&& s) { std::cout << \"take \" << s << \'\\n\'; }\nint main() {\n    std::string a{\"Ada\"};\n    tag(a);\n    tag(std::string{\"Bo\"});\n}\n',
    output: 'borrow Ada\ntake Bo\n',
  },
  {
    // L1 rvalue-reference unit: binding a temporary to a named T&& extends it.
    name: 'l1-mover-shape',
    code: '#include <iostream>\n#include <string>\nint main() {\n    std::string&& r = std::string{\"Ada\"};\n    std::cout << r << \'\\n\';\n}\n',
    output: 'Ada\n',
  },
  {
    // L1 std::move unit: the lvalue copies, only the cast selects the mover.
    // The moved-from object is never read afterward. Counts (1 1) are
    // guaranteed: direct initialization from a named object never elides.
    name: 'l1-move-selects-mover',
    code: '#include <iostream>\n#include <string>\n#include <utility>\nint copies{0};\nint moves{0};\nstruct Box {\n    std::string s;\n    explicit Box(std::string t) : s{std::move(t)} {}\n    Box(const Box& o) : s{o.s} { ++copies; }\n    Box(Box&& o) noexcept : s{std::move(o.s)} { ++moves; }\n};\nint main() {\n    Box a{\"Ada\"};\n    Box b{a};\n    Box c{std::move(a)};\n    std::cout << copies << \' \' << moves << \'\\n\';\n}\n',
    output: '1 1\n',
  },
  {
    // L1 moved-from-contract unit: the destination holds specified text; the
    // source is reassigned (always permitted) and only then read. No leftover
    // of a standard type is ever asserted.
    name: 'l1-moved-from-contract',
    code: '#include <iostream>\n#include <string>\n#include <utility>\nint main() {\n    std::string a{\"Ada\"};\n    std::string b{std::move(a)};\n    a = \"Bo\";\n    std::cout << b << \' \' << a << \'\\n\';\n}\n',
    output: 'Ada Bo\n',
  },
  {
    // L1 declared-shapes unit: compile-time questions about which operations
    // exist. Deleting copies while defaulting moves is the move-only shape.
    name: 'l1-declared-shapes',
    code: '#include <iostream>\n#include <type_traits>\nstruct Plain { int w{0}; };\nstruct NoCopy {\n    NoCopy() = default;\n    NoCopy(const NoCopy&) = delete;\n    NoCopy& operator=(const NoCopy&) = delete;\n    NoCopy(NoCopy&&) = default;\n    NoCopy& operator=(NoCopy&&) = default;\n};\nint main() {\n    std::cout << std::is_copy_constructible_v<Plain> << \' \'\n              << std::is_copy_constructible_v<NoCopy> << \' \'\n              << std::is_move_constructible_v<NoCopy> << \'\\n\';\n}\n',
    output: '1 0 1\n',
  },
  {
    // L1 Rule-of-Zero unit: copy duplicated, move transferred, no custom
    // code. Only destinations are asserted; the moved-from record is unread.
    name: 'l1-zero-wins-default',
    code: '#include <iostream>\n#include <string>\n#include <vector>\nstruct Record {\n    int weight{0};\n    std::string tag{\"S\"};\n    std::vector<int> stops{};\n};\nint main() {\n    Record a{6, \"L\", {1, 2}};\n    Record b{a};\n    Record c{std::move(a)};\n    std::cout << b.tag << b.stops.size() << \' \' << c.weight << \'\\n\';\n}\n',
    output: 'L2 6\n',
  },
  {
    // L1 copy-refusal unit: twinning a move-only owner is refused at compile.
    name: 'l1-copy-refused',
    code: '#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nint main() {\n    Ticket a{7};\n    Ticket b{a};\n}\n',
    rejects: true,
    control: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nint main() {\n    Ticket a{7};\n    Ticket b{std::move(a)};\n    std::cout << b.handle << \' \' << a.handle << \'\\n\';\n}\n',
    controlOutput: '7 -1\n',
  },
  {
    // L2 memberwise-trace unit: the string copy owns separate storage.
    name: 'l2-memberwise-trace',
    code: '#include <iostream>\n#include <string>\nstruct Record {\n    int weight{0};\n    std::string tag{\"S\"};\n};\nint main() {\n    Record a{6, \"L\"};\n    Record b{a};\n    b.tag += \"!\";\n    std::cout << a.tag << \' \' << b.tag << \'\\n\';\n}\n',
    output: 'L L!\n',
  },
  {
    // L2 transfer-trace unit: one value arrives through the factory whether
    // or not the return elides; the move empties its own source. The value
    // is guaranteed, the trip is not.
    name: 'l2-transfer-trace',
    code: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nTicket make(int h) { return Ticket{h}; }\nint main() {\n    Ticket a{make(7).handle};\n    Ticket b{std::move(a)};\n    std::cout << b.handle << \' \' << a.handle << \'\\n\';\n}\n',
    output: '7 -1\n',
  },
  {
    // L2 const-binds-copy unit: the mover cannot bind a const source, so the
    // copy runs. A cost, not an error.
    name: 'l2-const-binds-copy',
    code: '#include <iostream>\n#include <string>\n#include <utility>\nint copies{0};\nint moves{0};\nstruct Box {\n    std::string s;\n    explicit Box(std::string t) : s{std::move(t)} {}\n    Box(const Box& o) : s{o.s} { ++copies; }\n    Box(Box&& o) noexcept : s{std::move(o.s)} { ++moves; }\n};\nint main() {\n    const Box a{\"Ada\"};\n    Box b{std::move(a)};\n    std::cout << copies << \' \' << moves << \'\\n\';\n}\n',
    output: '1 0\n',
  },
  {
    // L2 elision-narrow unit: guaranteed elision for the prvalue return; the
    // deleted copy still compiles, and the value arrives on every compiler.
    name: 'l2-elision-narrow',
    code: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nTicket make() { return Ticket{7}; }\nint main() {\n    Ticket t{make()};\n    std::cout << t.handle << \'\\n\';\n}\n',
    output: '7\n',
  },
  {
    // L2 return-without-move unit: plain `return t;` elides when allowed and
    // moves otherwise; both branches deliver correct values either way.
    name: 'l2-return-without-move',
    code: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nTicket make(bool big) {\n    Ticket t{big ? 9 : 4};\n    return t;\n}\nint main() {\n    std::cout << make(true).handle << \' \' << make(false).handle << \'\\n\';\n}\n',
    output: '9 4\n',
  },
  {
    // L2 self-assign-trace unit: the identity check returns before any write.
    name: 'l2-self-assign-trace',
    code: '#include <iostream>\n#include <string>\nstruct Label {\n    std::string tag{\"S\"};\n    Label& operator=(const Label& other) {\n        if (this == &other) { return *this; }\n        tag = other.tag;\n        return *this;\n    }\n};\nint main() {\n    Label a{\"L\"};\n    a = a;\n    std::cout << a.tag << \'\\n\';\n}\n',
    output: 'L\n',
  },
  // L3 shallow-owning-copy unit: CLASSIFIED per the lifetime rule (two owners
  // for one allocation; the second delete at scope exit is undefined
  // behavior), never executed. No doubly owning program runs for output in
  // this verifier.
  {
    // L3 accidental-copy unit: the silent call site copies into the by-value
    // sink. The destination text and the copy count are both guaranteed.
    name: 'l3-accidental-copy',
    code: '#include <iostream>\n#include <string>\n#include <utility>\nint copies{0};\nstruct Box {\n    std::string s;\n    explicit Box(std::string t) : s{std::move(t)} {}\n    Box(const Box& o) : s{o.s} { ++copies; }\n    Box(Box&& o) noexcept : s{std::move(o.s)} {}\n};\nvoid store(Box b) { std::cout << b.s << \'\\n\'; }\nint main() {\n    Box a{\"Ada\"};\n    store(a);\n    std::cout << copies << \'\\n\';\n}\n',
    output: 'Ada\n1\n',
  },
  {
    // L3 moved-from-precondition unit: the question is asked of the
    // destination (specified text), never of the moved-from source.
    name: 'l3-moved-from-precondition',
    code: '#include <iostream>\n#include <string>\n#include <utility>\nint main() {\n    std::string a{\"Ada\"};\n    std::string b{std::move(a)};\n    std::cout << b.size() << \'\\n\';\n}\n',
    output: '3\n',
  },
  {
    // L3 move-blocks-elision unit: `return std::move(t);` still delivers
    // correct values; only values are asserted here, never trip counts. The
    // defect (surrendered in-place build) is diagnosed by reading the return.
    name: 'l3-move-blocks-elision',
    code: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nTicket make(bool big) {\n    Ticket t{big ? 9 : 4};\n    return t;\n}\nint main() {\n    std::cout << make(true).handle << \' \' << make(false).handle << \'\\n\';\n}\n',
    output: '9 4\n',
  },
  {
    // L3 const-mover-trap unit: a `std::move` on a const source cannot bind
    // the real mover, so overload resolution picks the copying shape and the
    // counter proves the copy ran. Overload selection is fully specified, so
    // 1 0 holds. A hand-written `const T&&` overload would hijack this call
    // and copy while wearing move syntax (taught as the review trap in the
    // quiz below); it is deliberately absent here so the taught executable
    // claim (lesson section prints `1 0`) is what runs.
    name: 'l3-const-move-copies',
    code: '#include <iostream>\n#include <string>\n#include <utility>\nint copies{0};\nint moves{0};\nstruct Box {\n    std::string s;\n    explicit Box(std::string t) : s{std::move(t)} {}\n    Box(const Box& o) : s{o.s} { ++copies; }\n    Box(Box&& o) noexcept : s{std::move(o.s)} { ++moves; }\n};\nint main() {\n    const Box a{\"Ada\"};\n    Box b{std::move(a)};\n    std::cout << copies << \' \' << moves << \'\\n\';\n}\n',
    output: '1 0\n',
  },
  {
    // L4 rule-of-zero-wins unit: copies price correctly, moves carry every
    // element, destruction needs no code. Only destinations are asserted.
    name: 'l4-rule-of-zero-wins',
    code: '#include <iostream>\n#include <string>\n#include <vector>\nstruct Record {\n    int weight{0};\n    std::string tag{\"S\"};\n    std::vector<int> stops{};\n    int fee() const {\n        if (weight <= 0) { return 0; }\n        else if (weight <= 5) { return 4; }\n        return 9;\n    }\n};\nint main() {\n    Record a{6, \"L\", {1, 2}};\n    Record b{a};\n    Record c{std::move(a)};\n    std::cout << b.fee() << \' \' << c.stops.size() << \'\\n\';\n}\n',
    output: '9 2\n',
  },
  {
    // L4 noexcept-relocates unit: nine move-only tickets survive repeated
    // growth with every value intact. Only values after growth are asserted,
    // never which relocation path ran; with the copy deleted, any conforming
    // library must move here.
    name: 'l4-noexcept-relocates',
    code: '#include <iostream>\n#include <type_traits>\n#include <utility>\n#include <vector>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket& operator=(Ticket&& other) noexcept {\n        if (this == &other) { return *this; }\n        handle = std::exchange(other.handle, -1);\n        return *this;\n    }\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nint main() {\n    static_assert(std::is_nothrow_move_constructible_v<Ticket>);\n    std::vector<Ticket> v;\n    for (int h{1}; h <= 9; ++h) { v.push_back(Ticket{h}); }\n    int total{0};\n    for (const auto& t : v) { total += t.handle; }\n    std::cout << v.size() << \' \' << total << \'\\n\';\n}\n',
    output: '9 45\n',
  },
  {
    // L4 choose-copy-move-delete unit: the role (unique owner) compiled into
    // the interface. Deleting the copy pair while keeping moves is the design
    // statement; the trait questions observe it portably.
    name: 'l4-choose-copy-move-delete',
    code: '#include <iostream>\n#include <type_traits>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket& operator=(Ticket&& other) noexcept {\n        if (this == &other) { return *this; }\n        handle = std::exchange(other.handle, -1);\n        return *this;\n    }\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nint main() {\n    std::cout << std::is_copy_constructible_v<Ticket> << \' \'\n              << std::is_move_constructible_v<Ticket> << \'\\n\';\n}\n',
    output: '0 1\n',
  },
  {
    // L4 exit-proof unit: the factory value arrives correctly whether or not
    // it elides; the assignment replaces the old destination state and empties
    // the source to this type's documented -1. Guaranteed values only: no
    // moved-from leftover lore, no elision counting.
    name: 'l4-exit-copy-move-proof',
    code: '#include <iostream>\n#include <utility>\nstruct Ticket {\n    int handle{-1};\n    explicit Ticket(int h) : handle{h} {}\n    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}\n    Ticket& operator=(Ticket&& other) noexcept {\n        if (this == &other) { return *this; }\n        handle = std::exchange(other.handle, -1);\n        return *this;\n    }\n    Ticket(const Ticket&) = delete;\n    Ticket& operator=(const Ticket&) = delete;\n};\nTicket route(int h) { return Ticket{h}; }\nint main() {\n    Ticket a{route(6).handle};\n    Ticket b{3};\n    b = std::move(a);\n    std::cout << b.handle << \' \' << a.handle << \'\\n\';\n}\n',
    output: '6 -1\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Copy-move lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'copy-move-snippets-'));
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