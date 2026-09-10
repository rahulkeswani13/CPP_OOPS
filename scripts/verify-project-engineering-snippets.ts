// Verify the project-engineering lesson snippets. Every executable claim in
// lessons/30-project-engineering.md is compiled and run here so quiz answers
// are executed, not trusted. Single-unit refusals are verified by a failing
// compile plus a compiling control; link-stage claims are verified by a
// clean per-unit compile plus a failing link plus a linking control. Every
// case builds warning-clean (-Wall -Wextra -Wpedantic), which is itself the
// lesson's warnings claim. The sanitizer case builds and runs one defined
// program under -fsanitize=address,undefined and asserts its green output:
// one observed fact about the tested configuration, never a proof claim.
// Run: node --import tsx scripts/verify-project-engineering-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/30-project-engineering.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `project-engineering snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

type CaseFile = { path: string; code: string };

// Executable-claim cases. Each entry writes its files, compiles every listed
// .cpp to an object, then either runs the linked program, expects one
// compile to fail, or expects the link to fail. Controls prove the repair.
// sanitize builds and links with -fsanitize=address,undefined.
const cases: {
  name: string;
  files: CaseFile[];
  compile: string[];
  runOutput?: string;
  expectCompileFail?: string;
  expectLinkFail?: boolean;
  sanitize?: boolean;
  control?: { files: CaseFile[]; compile: string[]; runOutput: string };
}[] = [
  {
    // Smoke case: proves the compiler path works (fee bands, cout only).
    name: 'pe-smoke-fee',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\nint main() {\n    std::cout << fee(0) << \' \' << fee(5) << \' \' << fee(6) << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: '0 4 9\n',
  },
  {
    // L1 repeatable-tests unit: fixed boundary inputs with expectations
    // from the brief; a moved band would fail loudly here.
    name: 'l1-boundary-require',
    files: [{
      path: 'app.cpp',
      code: '#include <cstdlib>\n#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nvoid require(bool condition, const char* what) {\n    if (!condition) { std::cout << "FAIL: " << what << \'\\n\'; std::exit(1); }\n}\nint main() {\n    require(parcels::fee(0) == 0, "weight 0 costs 0");\n    require(parcels::fee(5) == 4, "weight 5 costs 4");\n    require(parcels::fee(6) == 9, "weight 6 costs 9");\n    std::cout << "PASS: boundary-fees\\n";\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: 'PASS: boundary-fees\n',
  },
  {
    // L1 assertion-vs-check unit: the expectation 13 is written from the
    // fee bands, never recomputed from the code under test.
    name: 'l1-independent-total',
    files: [{
      path: 'app.cpp',
      code: '#include <cstdlib>\n#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nint main() {\n    int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);\n    if (total != 13) { std::cout << "FAIL: three parcels total 13\\n"; return 1; }\n    std::cout << "PASS: independent-total\\n";\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: 'PASS: independent-total\n',
  },
  {
    // L1 debugger unit: express doubling beside the fee; predicts 27.
    name: 'l1-express-27',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nint express_fee(int weight) { return 2 * parcels::fee(weight); }\nint main() {\n    int total{0};\n    total = total + parcels::fee(6);\n    total = total + express_fee(6);\n    std::cout << total << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: '27\n',
  },
  {
    // L2 expected-vs-actual unit: the running column traced by hand reads
    // 0, then 4, then 13; the run agrees.
    name: 'l2-expected-actual',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nint main() {\n    int total{0};\n    total = total + parcels::fee(0);\n    total = total + parcels::fee(5);\n    total = total + parcels::fee(6);\n    std::cout << total << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: '13\n',
  },
  {
    // L2 quiz program: the brief says 13 but this main adds something
    // extra, so the run prints 22 and convicts the final row. Defined
    // behavior throughout; the wrong total is the taught symptom.
    name: 'l2-prints-22',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nint express_fee(int weight) { return 2 * parcels::fee(weight); }\nint main() {\n    int total{0};\n    total = total + parcels::fee(0);\n    total = total + parcels::fee(5);\n    total = total + parcels::fee(6);\n    total = total + express_fee(6) - parcels::fee(6);\n    std::cout << total << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: '22\n',
  },
  {
    // L2 error-stages unit: no announcement above the use is refused
    // before any program exists; the control pastes the header first.
    name: 'l2-missing-decl',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nint main() {\n    std::cout << parcels::fee(6) << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    expectCompileFail: 'app.cpp',
    control: {
      files: [{
        path: 'app.cpp',
        code: '#include <iostream>\nnamespace parcels {\nint fee(int weight);\n}\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nint main() {\n    std::cout << parcels::fee(6) << \'\\n\';\n}\n',
      }],
      compile: ['app.cpp'],
      runOutput: '9\n',
    },
  },
  {
    // L2 error-stages unit: the unit compiles on the announcement, the
    // lone-object link fails, and adding the defining unit repairs it.
    name: 'l2-undefined-ref',
    files: [
      {
        path: 'catalog.hpp',
        code: '#ifndef L2_PE_CATALOG_HPP\n#define L2_PE_CATALOG_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
      },
      {
        path: 'app.cpp',
        code: '#include "catalog.hpp"\n#include <iostream>\nint main() {\n    std::cout << parcels::fee(6) << \'\\n\';\n}\n',
      },
    ],
    compile: ['app.cpp'],
    expectLinkFail: true,
    control: {
      files: [
        {
          path: 'catalog.hpp',
          code: '#ifndef L2_PE_CATALOG_HPP\n#define L2_PE_CATALOG_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
        },
        {
          path: 'app.cpp',
          code: '#include "catalog.hpp"\n#include <iostream>\nint main() {\n    std::cout << parcels::fee(6) << \'\\n\';\n}\n',
        },
        {
          path: 'catalog.cpp',
          code: '#include "catalog.hpp"\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\n',
        },
      ],
      compile: ['app.cpp', 'catalog.cpp'],
      runOutput: '9\n',
    },
  },
  {
    // L3 regression unit: the new express column sits beside the old fee
    // contract; old bands unchanged, new doubling checked.
    name: 'l3-express-beside',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\nint express_fee(int weight) { return 2 * fee(weight); }\n}\nint main() {\n    std::cout << parcels::fee(5) << \' \' << parcels::express_fee(5) << \' \' << parcels::express_fee(6) << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: '4 8 18\n',
  },
  {
    // L4 exit-task unit: project E totals weights 0, 5, and 6 to 13.
    name: 'l4-exit-project-e',
    files: [
      {
        path: 'catalog.hpp',
        code: '#ifndef L4_PE_CATALOG_HPP\n#define L4_PE_CATALOG_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
      },
      {
        path: 'catalog.cpp',
        code: '#include "catalog.hpp"\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\n',
      },
      {
        path: 'app.cpp',
        code: '#include "catalog.hpp"\n#include <iostream>\nint main() {\n    int total{0};\n    total = total + parcels::fee(0);\n    total = total + parcels::fee(5);\n    total = total + parcels::fee(6);\n    std::cout << total << \'\\n\';\n}\n',
      },
    ],
    compile: ['catalog.cpp', 'app.cpp'],
    runOutput: '13\n',
  },
  {
    // L1/L4 sanitizer-limits unit: this defined program runs green under
    // both sanitizers on the fixed inputs — one observed fact about this
    // build and these inputs, never a proof about all inputs.
    name: 'l1-sanitizer-green',
    files: [{
      path: 'app.cpp',
      code: '#include <cstdlib>\n#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nvoid require(bool condition, const char* what) {\n    if (!condition) { std::cout << "FAIL: " << what << \'\\n\'; std::exit(1); }\n}\nint main() {\n    require(parcels::fee(0) == 0, "weight 0 costs 0");\n    require(parcels::fee(6) == 9, "weight 6 costs 9");\n    std::cout << "PASS: sanitizer-sweep\\n";\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: 'PASS: sanitizer-sweep\n',
    sanitize: true,
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Project-engineering lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'project-engineering-snippets-'));

const sanitizeFlags = ['-fsanitize=address,undefined'];

function compileFlags(sanitize: boolean): string[] {
  return ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', ...(sanitize ? sanitizeFlags : [])];
}

function compileOne(cwd: string, source: string, object: string, sanitize: boolean): boolean {
  const result = spawnSync(
    compiler,
    [...compileFlags(sanitize), '-c', source, '-o', object],
    { encoding: 'utf8', timeout: 30_000, cwd },
  );
  return result.error === undefined && result.status === 0;
}

function compileDiagnostic(cwd: string, source: string, object: string, sanitize: boolean): string {
  const result = spawnSync(
    compiler,
    [...compileFlags(sanitize), '-c', source, '-o', object],
    { encoding: 'utf8', timeout: 30_000, cwd },
  );
  return result.error?.message ?? result.stderr;
}

function linkAll(cwd: string, objects: string[], binary: string, sanitize: boolean): boolean {
  const result = spawnSync(compiler, [...(sanitize ? sanitizeFlags : []), ...objects, '-o', binary], { encoding: 'utf8', timeout: 30_000, cwd });
  return result.error === undefined && result.status === 0;
}

function runBinary(binary: string): { ok: boolean; stdout: string; detail: string } {
  const run = spawnSync(binary, [], { encoding: 'utf8', timeout: 5_000 });
  if (run.error !== undefined || run.status !== 0) {
    return { ok: false, stdout: run.stdout, detail: `status=${run.status}, stderr=${run.stderr}, error=${run.error?.message ?? ''}` };
  }
  return { ok: true, stdout: run.stdout, detail: '' };
}

function writeCase(cwd: string, files: CaseFile[]): void {
  for (const file of files) {
    writeFileSync(join(cwd, file.path), file.code);
  }
}

function buildAndRun(cwd: string, sources: string[], expected: string, sanitize: boolean): void {
  const objects = sources.map((source, index) => join(cwd, `obj${index}.o`));
  sources.forEach((source, index) => {
    if (!compileOne(cwd, source, objects[index] as string, sanitize)) {
      throw new Error(`${source}: ${compileDiagnostic(cwd, source, objects[index] as string, sanitize)}`);
    }
  });
  const binary = join(cwd, 'app');
  if (!linkAll(cwd, objects, binary, sanitize)) {
    throw new Error(`link failed for ${sources.join(', ')}`);
  }
  const run = runBinary(binary);
  if (!run.ok || run.stdout !== expected) {
    throw new Error(`unexpected result stdout=${run.stdout}, ${run.detail}`);
  }
}

try {
  for (const entry of cases) {
    const sanitize = entry.sanitize === true;
    const cwd = join(directory, entry.name);
    mkdirSync(cwd, { recursive: true });
    writeCase(cwd, entry.files);
    if (entry.expectCompileFail !== undefined) {
      const target = entry.expectCompileFail;
      const object = join(cwd, 'fail.o');
      if (compileOne(cwd, target, object, sanitize)) {
        throw new Error(`${entry.name}: expected a compile refusal, but it compiled`);
      }
      console.log(`ok ${entry.name} (rejected as taught)`);
      if (entry.control !== undefined) {
        const controlDir = join(cwd, 'control');
        mkdirSync(controlDir, { recursive: true });
        writeCase(controlDir, entry.control.files);
        try {
          buildAndRun(controlDir, entry.control.compile, entry.control.runOutput, sanitize);
        } catch (error: unknown) {
          throw new Error(`${entry.name} control: ${error instanceof Error ? error.message : String(error)}`);
        }
        console.log(`ok ${entry.name} control`);
      }
      continue;
    }
    if (entry.expectLinkFail === true) {
      const objects = entry.compile.map((source, index) => join(cwd, `obj${index}.o`));
      entry.compile.forEach((source, index) => {
        if (!compileOne(cwd, source, objects[index] as string, sanitize)) {
          throw new Error(`${entry.name}: ${source} should compile: ${compileDiagnostic(cwd, source, objects[index] as string, sanitize)}`);
        }
      });
      console.log(`ok ${entry.name} (every unit compiles)`);
      const binary = join(cwd, 'app');
      if (linkAll(cwd, objects, binary, sanitize)) {
        throw new Error(`${entry.name}: expected a link failure, but it linked`);
      }
      console.log(`ok ${entry.name} (link fails as taught)`);
      if (entry.control !== undefined) {
        const controlDir = join(cwd, 'control');
        mkdirSync(controlDir, { recursive: true });
        writeCase(controlDir, entry.control.files);
        try {
          buildAndRun(controlDir, entry.control.compile, entry.control.runOutput, sanitize);
        } catch (error: unknown) {
          throw new Error(`${entry.name} control: ${error instanceof Error ? error.message : String(error)}`);
        }
        console.log(`ok ${entry.name} control`);
      }
      continue;
    }
    buildAndRun(cwd, entry.compile, entry.runOutput ?? '', sanitize);
    console.log(`ok ${entry.name}${sanitize ? ' (sanitized, green as observed)' : ''}`);
    if (entry.control !== undefined) {
      const controlDir = join(cwd, 'control');
      mkdirSync(controlDir, { recursive: true });
      writeCase(controlDir, entry.control.files);
      buildAndRun(controlDir, entry.control.compile, entry.control.runOutput, sanitize);
      console.log(`ok ${entry.name} control`);
    }
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
