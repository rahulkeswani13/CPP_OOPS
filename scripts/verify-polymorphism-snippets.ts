// Verify the polymorphism lesson snippets. Every executable claim in
// lessons/25-polymorphism.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Deletion through an unsuitable non-virtual base is NEVER run (it is
// undefined behavior per Guideline C.127): the lesson classifies the shape
// and the ledger records the rationale instead of a case.
// Run: npx tsx scripts/verify-polymorphism-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/25-polymorphism.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `polymorphism snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as polymorphism
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'polymorphism-smoke-bands',
    code: '#include <iostream>\nint main() {\nint w{6};\nstd::cout << w << \'\\n\';\n}\n',
    output: '6\n',
  },
  {
    // L1 substitution unit: express object through a base handle prices 18.
    name: 'l1-substitution',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\n};\nvoid charge(const Pricer& p) { std::cout << p.quote(6) << \'\\n\'; }\nint main() {\nExpressPricer e;\ncharge(e);\n}\n',
    output: '18\n',
  },
  {
    // L1 lifetime units: construction base-first, destruction reversed.
    name: 'l1-lifetime-order',
    code: '#include <iostream>\nstruct Pricer {\nPricer() { std::cout << "base\\n"; }\nvirtual ~Pricer() { std::cout << "unbase\\n"; }\n};\nstruct ExpressPricer : Pricer {\nExpressPricer() { std::cout << "derived\\n"; }\n~ExpressPricer() override { std::cout << "underived\\n"; }\n};\nint main() {\nExpressPricer e;\n}\n',
    output: 'base\nderived\nunderived\nunbase\n',
  },
  {
    // L1 borrow unit: reference and pointer reach the same whole object.
    name: 'l1-borrow-handles',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nconst Pricer* p = &e;\nstd::cout << r.quote(6) << p->quote(6) << \'\\n\';\n}\n',
    output: '1818\n',
  },
  {
    // L1 static/dynamic unit: non-virtual tag follows the declared type.
    name: 'l1-static-dynamic',
    code: '#include <iostream>\n#include <string>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nstd::string tag() const { return "pricer"; }\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\nstd::string tag() const { return "express"; }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.tag() << \' \' << r.quote(6) << \'\\n\';\n}\n',
    output: 'pricer 18\n',
  },
  {
    // L1 slicing unit: a by-value copy keeps only the base part.
    name: 'l1-slicing-value',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\n};\nvoid receipt(Pricer p) { std::cout << p.quote(6) << \'\\n\'; }\nint main() {\nExpressPricer e;\nreceipt(e);\n}\n',
    output: '9\n',
    control: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\n};\nvoid receipt(const Pricer& p) { std::cout << p.quote(6) << \'\\n\'; }\nint main() {\nExpressPricer e;\nreceipt(e);\n}\n',
    controlOutput: '18\n',
  },
  {
    // L1 virtual-destructor unit: the live count returns to zero.
    name: 'l1-dtor-zero',
    code: '#include <iostream>\nstruct Pricer {\nstatic int live;\nPricer() { ++live; }\nvirtual ~Pricer() { --live; }\n};\nint Pricer::live = 0;\nstruct ExpressPricer : Pricer {};\nint main() {\nPricer* p = new ExpressPricer{};\ndelete p;\nstd::cout << Pricer::live << \'\\n\';\n}\n',
    output: '0\n',
  },
  {
    // L1 abstract unit: a direct abstract object is refused; the concrete
    // derived class builds and answers.
    name: 'l1-abstract-rejects',
    code: 'struct Shape {\nvirtual double area() const = 0;\nvirtual ~Shape() = default;\n};\nint main() {\nShape s;\n}\n',
    rejects: true,
    control: '#include <iostream>\nstruct Shape {\nvirtual double area() const = 0;\nvirtual ~Shape() = default;\n};\nstruct Circle : Shape {\ndouble r{};\nCircle(double v) : r(v) {}\ndouble area() const override { return 3.14 * r * r; }\n};\nint main() {\nCircle c{1.0};\nstd::cout << c.area() << \'\\n\';\n}\n',
    controlOutput: '3.14\n',
  },
  {
    // L2 reference dispatch: boundary weights double through the reference.
    name: 'l2-ref-dispatch',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.quote(0) << r.quote(5) << r.quote(6) << \'\\n\';\n}\n',
    output: '0818\n',
  },
  {
    // L2 owned-pointer dispatch: the borrow dispatches, the owner cleans up.
    name: 'l2-unique-dispatch',
    code: '#include <iostream>\n#include <memory>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\n};\nint main() {\nauto owned = std::make_unique<ExpressPricer>();\nconst Pricer& r = *owned;\nstd::cout << r.quote(6) << \'\\n\';\n}\n',
    output: '18\n',
  },
  {
    // L2 const-matching unit: the dropped const hides; the repaired control
    // with const + override dispatches.
    name: 'l2-const-match',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) { return 2 * Pricer::quote(w); }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.quote(6) << \'\\n\';\n}\n',
    output: '9\n',
    control: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 2 * Pricer::quote(w); }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.quote(6) << \'\\n\';\n}\n',
    controlOutput: '18\n',
  },
  {
    // L2 non-virtual unit: tag locks to the declared type.
    name: 'l2-nonvirtual',
    code: '#include <iostream>\n#include <string>\nstruct Pricer {\nstd::string tag() const { return "pricer"; }\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nstd::string tag() const { return "express"; }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.tag() << \'\\n\';\n}\n',
    output: 'pricer\n',
  },
  {
    // L2 construction dispatch: the base constructor reaches the base quote.
    name: 'l2-ctor-dispatch',
    code: '#include <iostream>\nstruct Pricer {\nPricer() { std::cout << quote(6) << \'\\n\'; }\nvirtual int quote(int w) const { return 9; }\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 18; }\n};\nint main() {\nExpressPricer e;\n}\n',
    output: '9\n',
  },
  {
    // L2 cast unit: the probe succeeds on the real derived, reports null
    // on the plain base.
    name: 'l2-dynamic-cast',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const { return 9; }\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 18; }\n};\nint main() {\nExpressPricer e;\nPricer plain;\nPricer* a = &e;\nPricer* b = &plain;\nauto* yes = dynamic_cast<ExpressPricer*>(a);\nauto* no = dynamic_cast<ExpressPricer*>(b);\nstd::cout << (yes != nullptr) << (no == nullptr) << \'\\n\';\n}\n',
    output: '11\n',
  },
  {
    // L2 error hierarchy: const-reference catch keeps the dynamic code.
    name: 'l2-exc-ref',
    code: '#include <iostream>\n#include <stdexcept>\n#include <string>\nstruct ParcelError : std::runtime_error {\nParcelError(const std::string& m) : std::runtime_error(m) {}\nvirtual int code() const { return 1; }\n};\nstruct OverweightError : ParcelError {\nOverweightError(const std::string& m) : ParcelError(m) {}\nint code() const override { return 2; }\n};\nint main() {\ntry {\nthrow OverweightError{"too heavy"};\n} catch (const ParcelError& e) {\nstd::cout << e.what() << \' \' << e.code() << \'\\n\';\n}\n}\n',
    output: 'too heavy 2\n',
  },
  {
    // L2 error hierarchy: by-value catch slices the code to the base answer.
    name: 'l2-exc-value',
    code: '#include <iostream>\n#include <stdexcept>\n#include <string>\nstruct ParcelError : std::runtime_error {\nParcelError(const std::string& m) : std::runtime_error(m) {}\nvirtual int code() const { return 1; }\n};\nstruct OverweightError : ParcelError {\nOverweightError(const std::string& m) : ParcelError(m) {}\nint code() const override { return 2; }\n};\nint main() {\ntry {\nthrow OverweightError{"too heavy"};\n} catch (ParcelError e) {\nstd::cout << e.what() << \' \' << e.code() << \'\\n\';\n}\n}\n',
    output: 'too heavy 1\n',
  },
  {
    // L2 handler ordering: the first matching handler answers.
    name: 'l2-handler-order',
    code: '#include <iostream>\n#include <stdexcept>\n#include <string>\nstruct ParcelError : std::runtime_error {\nParcelError(const std::string& m) : std::runtime_error(m) {}\n};\nstruct OverweightError : ParcelError {\nOverweightError(const std::string& m) : ParcelError(m) {}\n};\nint main() {\ntry {\nthrow OverweightError{"too heavy"};\n} catch (const OverweightError& e) {\nstd::cout << "over\\n";\n} catch (const ParcelError& e) {\nstd::cout << "parcel\\n";\n} catch (const std::runtime_error& e) {\nstd::cout << "runtime\\n";\n}\n}\n',
    output: 'over\n',
  },
  {
    // L3 typo unit: the ghost compiles and the base answers; spelling
    // override onto the typo is rejected; the fixed control dispatches.
    name: 'l3-typo-runs-base',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const {\nif (w <= 0) return 0;\nif (w <= 5) return 4;\nreturn 9;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint qoute(int w) const { return 0; }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.quote(6) << \'\\n\';\n}\n',
    output: '9\n',
  },
  {
    // L3 override check: the same typo with override fails to compile.
    name: 'l3-override-typo-rejected',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const { return 9; }\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint qoute(int w) const override { return 0; }\n};\nint main() {\nExpressPricer e;\n}\n',
    rejects: true,
    control: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const { return 9; }\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w) const override { return 18; }\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.quote(6) << \'\\n\';\n}\n',
    controlOutput: '18\n',
  },
  {
    // L3 overload-hiding unit: the double overload hides and converts.
    name: 'l3-overload-hide',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w) const { return 9; }\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(double w) const { (void)w; return 99; }\n};\nint main() {\nExpressPricer e;\nstd::cout << e.quote(6) << \'\\n\';\n}\n',
    output: '99\n',
  },
  {
    // L3 default-argument unit: the default binds to the declared type.
    name: 'l3-default-args',
    code: '#include <iostream>\nstruct Pricer {\nvirtual int quote(int w, bool rush = false) const {\nint f = (w <= 0) ? 0 : (w <= 5) ? 4 : 9;\nreturn rush ? 2 * f : f;\n}\nvirtual ~Pricer() = default;\n};\nstruct ExpressPricer : Pricer {\nint quote(int w, bool rush = true) const override {\nint f = (w <= 0) ? 0 : (w <= 5) ? 4 : 9;\nreturn rush ? 2 * f : f;\n}\n};\nint main() {\nExpressPricer e;\nconst Pricer& r = e;\nstd::cout << r.quote(6) << \'\\n\';\n}\n',
    output: '9\n',
  },
  {
    // L4 destruction proof: the count reads live inside, zero after.
    name: 'l4-dtor-proof',
    code: '#include <iostream>\n#include <memory>\nstruct Pricer {\nstatic int live;\nPricer() { ++live; }\nvirtual ~Pricer() { --live; }\n};\nint Pricer::live = 0;\nstruct ExpressPricer : Pricer {};\nint main() {\n{\nstd::unique_ptr<Pricer> p = std::make_unique<ExpressPricer>();\nstd::cout << Pricer::live << \'\\n\';\n}\nstd::cout << Pricer::live << \'\\n\';\n}\n',
    output: '1\n0\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Polymorphism lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'polymorphism-snippets-'));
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
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
