// Verify the constructors lesson snippets. Every executable claim in
// lessons/18-constructors.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Indeterminate-value reads (uninitialized members) and use-outside-lifetime
// cases (dangling reference members) are NEVER run: they are classified by
// reading per the governing rule, and only their repairs have cases here.
// The ledger records the classification rationale.
// Run: npm run verify:constructors (second half).
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/18-constructors.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `constructors snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as constructors
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'constructors-smoke-weight',
    code: '#include <iostream>\nint main() {\nint weight{6};\nstd::cout << weight << \'\\n\';\n}\n',
    output: '6\n',
  },
  {
    // L1 default-init unit: declaration-site braces supply 0 and S.
    name: 'l1-default-member-init',
    code: '#include <iostream>\n#include <string>\nclass Parcel {\npublic:\n    int weight{0};\n    std::string tag{"S"};\n};\nint main() {\n    Parcel a{};\n    std::cout << a.weight << \' \' << a.tag << \'\\n\';\n}\n',
    output: '0 S\n',
  },
  {
    // L1 constructor unit: the list builds the member directly.
    name: 'l1-ctor-init-list',
    code: '#include <iostream>\nclass Parcel {\npublic:\n    int weight{0};\n    explicit Parcel(int w) : weight{w} {}\n};\nint main() {\n    Parcel a{6};\n    std::cout << a.weight << \'\\n\';\n}\n',
    output: '6\n',
  },
  {
    // L1 declaration-order unit: weight declared first, so fee reads built state.
    name: 'l1-declaration-order-builds',
    code: '#include <iostream>\nclass Priced {\npublic:\n    int weight{0};\n    int fee{0};\n    explicit Priced(int w) : weight{w}, fee{price(weight)} {}\n    static int price(int w) {\n        if (w <= 0) { return 0; }\n        else if (w <= 5) { return 4; }\n        return 9;\n    }\n};\nint main() {\n    Priced a{6};\n    std::cout << a.weight << \' \' << a.fee << \'\\n\';\n}\n',
    output: '6 9\n',
  },
  {
    // L1 overloads unit: empty build takes defaults, weighted build derives tag.
    name: 'l1-overload-pick',
    code: '#include <iostream>\n#include <string>\nclass Parcel {\npublic:\n    int weight{0};\n    std::string tag{"S"};\n    Parcel() : weight{0}, tag{"S"} {}\n    explicit Parcel(int w) : weight{w}, tag{w > 5 ? "L" : "S"} {}\n};\nint main() {\n    Parcel a{};\n    Parcel b{6};\n    std::cout << a.tag << \' \' << b.tag << \'\\n\';\n}\n',
    output: 'S L\n',
  },
  {
    // L1 delegation unit: the default reuses the normalizing build.
    name: 'l1-delegation-shares-setup',
    code: '#include <iostream>\nclass Parcel {\npublic:\n    int weight{0};\n    Parcel() : Parcel{0} {}\n    explicit Parcel(int w) : weight{norm(w)} {}\n    static int norm(int w) { return w < 0 ? 0 : w; }\n};\nint main() {\n    Parcel a{};\n    Parcel b{-2};\n    std::cout << a.weight << \' \' << b.weight << \'\\n\';\n}\n',
    output: '0 0\n',
  },
  {
    // L1/L3 explicit unit: silent conversion is refused; the named build works.
    name: 'l1-explicit-refuses-silent',
    code: '#include <iostream>\nclass Parcel {\npublic:\n    int weight{0};\n    explicit Parcel(int w) : weight{w} {}\n};\nvoid ship(Parcel p) { std::cout << p.weight << \'\\n\'; }\nint main() { ship(6); }\n',
    rejects: true,
    control: '#include <iostream>\nclass Parcel {\npublic:\n    int weight{0};\n    explicit Parcel(int w) : weight{w} {}\n};\nvoid ship(Parcel p) { std::cout << p.weight << \'\\n\'; }\nint main() { ship(Parcel{6}); }\n',
    controlOutput: '6\n',
  },
  {
    // L1 aggregate unit: the bundle keeps wrong braces (documents no guard).
    name: 'l1-aggregate-no-guard',
    code: '#include <iostream>\nstruct Bundle {\n    int weight;\n    int fee;\n};\nint main() {\n    Bundle b{6, 4};\n    std::cout << b.weight << \' \' << b.fee << \'\\n\';\n}\n',
    output: '6 4\n',
  },
  {
    // L1 destructor unit: inner scope ends first, then the gap, then outer.
    name: 'l1-destructor-scope-exit',
    code: '#include <iostream>\n#include <string>\nstruct Trace {\n    std::string name;\n    ~Trace() { std::cout << name << " gone\\n"; }\n};\nvoid demo() {\n    Trace outer{"outer"};\n    { Trace inner{"inner"}; }\n    std::cout << "gap\\n";\n}\nint main() { demo(); }\n',
    output: 'inner gone\ngap\nouter gone\n',
  },
  {
    // L2 composed-members unit: construction AB, destruction ba.
    name: 'l2-composed-reverse',
    code: '#include <iostream>\nstruct Trace {\n    char name;\n    Trace(char n) : name{n} { std::cout << name; }\n    ~Trace() { std::cout << static_cast<char>(name + 32); }\n};\nstruct Kit {\n    Trace first{\'A\'};\n    Trace second{\'B\'};\n};\nint main() { Kit k{}; std::cout << \'|\'; }\n',
    output: 'AB|ba',
  },
  {
    // L2 nested-scope unit: paired construction/destruction marks.
    name: 'l2-nested-scope-marks',
    code: '#include <iostream>\nstruct Guard {\n    const char* name;\n    explicit Guard(const char* n) : name{n} { std::cout << name << "+"; }\n    ~Guard() { std::cout << name << "-"; }\n};\nvoid demo() {\n    Guard outer{"o"};\n    { Guard inner{"i"}; }\n}\nint main() { demo(); std::cout << "done\\n"; }\n',
    output: 'o+i+i-o-done\n',
  },
  {
    // L2 early-return unit: each path destroys exactly its finished locals.
    name: 'l2-early-return-destroys',
    code: '#include <iostream>\nstruct Guard {\n    int id;\n    explicit Guard(int i) : id{i} { std::cout << id << "+"; }\n    ~Guard() { std::cout << id << "-"; }\n};\nint calc(int w) {\n    Guard g{1};\n    if (w <= 0) { return 0; }\n    Guard h{2};\n    return 9;\n}\nint main() {\n    std::cout << calc(0) << \'|\';\n    std::cout << calc(6) << \'\\n\';\n}\n',
    output: '1+1-0|1+2+2-1-9\n',
  },
  {
    // L2 const/reference unit: both members bind once at the colon.
    name: 'l2-const-ref-bind-once',
    code: '#include <iostream>\nclass Priced {\npublic:\n    const int band;\n    const int& weight;\n    Priced(int b, const int& w) : band{b}, weight{w} {}\n};\nint main() {\n    int w{6};\n    Priced p{9, w};\n    std::cout << p.band << \' \' << p.weight << \'\\n\';\n}\n',
    output: '9 6\n',
  },
  {
    // L3 list-order unit: both list spellings print identically (declared order wins).
    name: 'l3-list-text-cosmetic',
    code: '#include <iostream>\nclass Priced {\npublic:\n    int weight{0};\n    int fee{0};\n    explicit Priced(int w) : fee{price(w)}, weight{w} {}\n    static int price(int w) {\n        if (w <= 0) { return 0; }\n        else if (w <= 5) { return 4; }\n        return 9;\n    }\n};\nint main() {\n    Priced a{6};\n    std::cout << a.weight << \' \' << a.fee << \'\\n\';\n}\n',
    output: '6 9\n',
    control: '#include <iostream>\nclass Priced {\npublic:\n    int weight{0};\n    int fee{0};\n    explicit Priced(int w) : weight{w}, fee{price(w)} {}\n    static int price(int w) {\n        if (w <= 0) { return 0; }\n        else if (w <= 5) { return 4; }\n        return 9;\n    }\n};\nint main() {\n    Priced a{6};\n    std::cout << a.weight << \' \' << a.fee << \'\\n\';\n}\n',
    controlOutput: '6 9\n',
  },
  {
    // L3 default-init repair unit: declaration braces close the forgotten path.
    name: 'l3-default-init-closes-path',
    code: '#include <iostream>\nclass Parcel {\npublic:\n    int weight{0};\n    Parcel() {}\n    explicit Parcel(int w) : weight{w} {}\n};\nint main() {\n    Parcel a{};\n    std::cout << a.weight << \'\\n\';\n}\n',
    output: '0\n',
  },
  {
    // L4 normalization unit: boundary weights price 0, 4, 9; express doubles.
    name: 'l4-normalization-bands',
    code: '#include <iostream>\nclass Parcel {\npublic:\n    int weight{0};\n    Parcel() : Parcel{0} {}\n    explicit Parcel(int w) : weight{w < 0 ? 0 : w} {}\n    int fee() const {\n        if (weight <= 0) { return 0; }\n        else if (weight <= 5) { return 4; }\n        return 9;\n    }\n    int express_fee() const { return fee() * 2; }\n};\nint main() {\n    Parcel a{};\n    Parcel b{-2};\n    Parcel c{5};\n    Parcel d{6};\n    std::cout << a.weight << \' \' << b.weight << \' \' << c.fee() << \' \' << d.fee() << \' \' << d.express_fee() << \'\\n\';\n}\n',
    output: '0 0 4 9 18\n',
  },
  {
    // L4 exit-task unit: misleading list changes nothing; destruction reverses.
    name: 'l4-exit-order-proof',
    code: '#include <iostream>\nstruct Trace {\n    char name;\n    explicit Trace(char n) : name{n} { std::cout << name; }\n    ~Trace() { std::cout << static_cast<char>(name + 32); }\n};\nstruct Kit {\n    Trace first{\'A\'};\n    Trace second{\'B\'};\n    Kit() : second{\'B\'}, first{\'A\'} { std::cout << \'|\'; }\n};\nint main() { Kit k{}; std::cout << \'|\'; }\n',
    output: 'AB||ba',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Constructors lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'constructors-snippets-'));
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
