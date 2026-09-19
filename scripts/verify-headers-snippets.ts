// Verify the headers lesson snippets. Every executable claim in
// lessons/headers.md is compiled and run here so quiz answers are
// executed, not trusted. Single-unit refusals are verified by a failing
// compile plus a compiling control; link-stage claims are verified by a
// clean per-unit compile plus a failing link plus a linking control.
// Run: npm run verify:headers (second half).
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { codeFor, loadLesson, proseCodeBefore, splitAnnotatedFiles } from './lib/lesson-code.ts';

const lesson = loadLesson('lessons/headers.md');
const odrFiles = splitAnnotatedFiles(proseCodeBefore(lesson, 'l4-one-definition'));

type CaseFile = { path: string; code: string };

// Executable-claim cases. Each entry writes its files, compiles every listed
// .cpp to an object, then either runs the linked program, expects one
// compile to fail, or expects the link to fail. Controls prove the repair.
const cases: {
  name: string;
  files: CaseFile[];
  compile: string[];
  runOutput?: string;
  expectCompileFail?: string;
  expectLinkFail?: boolean;
  control?: { files: CaseFile[]; compile: string[]; runOutput: string };
}[] = [
  {
    // Smoke case: proves the compiler path works (fee bands, cout only).
    name: 'headers-smoke-fee',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\nint main() {\n    std::cout << fee(0) << \' \' << fee(5) << \' \' << fee(6) << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: '0 4 9\n',
  },
  {
    // L1 split unit: declaration in the header, single definition, main
    // calls through parcels::fee; two units compile, one program links.
    name: 'l1-split-build',
    files: [
      {
        path: 'calc.hpp',
        code: '#ifndef L1_SPLIT_CALC_HPP\n#define L1_SPLIT_CALC_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
      },
      {
        path: 'calc.cpp',
        code: '#include "calc.hpp"\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\n',
      },
      {
        path: 'app.cpp',
        code: '#include "calc.hpp"\n#include <iostream>\nint main() {\n    std::cout << parcels::fee(0) << \' \' << parcels::fee(5) << \' \' << parcels::fee(6) << \'\\n\';\n}\n',
      },
    ],
    compile: ['calc.cpp', 'app.cpp'],
    runOutput: '0 4 9\n',
  },
  {
    // L1 guard unit: the same header pasted twice still declares fee once.
    name: 'l1-guard-twice',
    files: [
      {
        path: 'calc.hpp',
        code: '#ifndef L1_GUARD_CALC_HPP\n#define L1_GUARD_CALC_HPP\nint fee(int weight);\n#endif\n',
      },
      {
        path: 'app.cpp',
        code: '#include "calc.hpp"\n#include "calc.hpp"\n#include <iostream>\nint fee(int weight) {\n    if (weight <= 5) { return 4; }\n    return 9;\n}\nint main() {\n    std::cout << fee(5) << \'\\n\';\n}\n',
      },
    ],
    compile: ['app.cpp'],
    runOutput: '4\n',
  },
  {
    // L1 namespace unit: identical names in two groups stay distinct.
    name: 'l1-namespace-qualify',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nnamespace parcels {\nint fee(int weight) { return 9; }\n}\nnamespace depot {\nint fee(int weight) { return weight + 1; }\n}\nint main() {\n    std::cout << parcels::fee(6) << \' \' << depot::fee(6) << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    runOutput: '9 7\n',
  },
  {
    // L2 missing-declaration unit: no announcement above the use is refused
    // before any program exists; the control pastes the header first.
    name: 'l2-missing-decl',
    files: [{
      path: 'app.cpp',
      code: '#include <iostream>\nint main() {\n    std::cout << fee(5) << \'\\n\';\n}\n',
    }],
    compile: ['app.cpp'],
    expectCompileFail: 'app.cpp',
    control: {
      files: [{
        path: 'app.cpp',
        code: '#include <iostream>\nint fee(int weight);\nint main() {\n    std::cout << fee(5) << \'\\n\';\n}\nint fee(int weight) {\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n',
      }],
      compile: ['app.cpp'],
      runOutput: '4\n',
    },
  },
  {
    // L2 undefined-reference unit: the unit compiles on the announcement,
    // the lone-object link fails, and adding the defining unit repairs it.
    name: 'l2-undefined-ref',
    files: [
      {
        path: 'calc.hpp',
        code: '#ifndef L2_LINK_CALC_HPP\n#define L2_LINK_CALC_HPP\nint fee(int weight);\n#endif\n',
      },
      {
        path: 'app.cpp',
        code: '#include "calc.hpp"\n#include <iostream>\nint main() {\n    std::cout << fee(5) << \'\\n\';\n}\n',
      },
    ],
    compile: ['app.cpp'],
    expectLinkFail: true,
    control: {
      files: [
        {
          path: 'calc.hpp',
          code: '#ifndef L2_LINK_CALC_HPP\n#define L2_LINK_CALC_HPP\nint fee(int weight);\n#endif\n',
        },
        {
          path: 'app.cpp',
          code: '#include "calc.hpp"\n#include <iostream>\nint main() {\n    std::cout << fee(5) << \'\\n\';\n}\n',
        },
        {
          path: 'calc.cpp',
          code: '#include "calc.hpp"\nint fee(int weight) {\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n',
        },
      ],
      compile: ['app.cpp', 'calc.cpp'],
      runOutput: '4\n',
    },
  },
  {
    // L3 duplicate-definition unit: a body in a shared header compiles twice
    // and fails the join; the control declares once and defines once.
    name: 'l3-duplicate-defn',
    files: [
      {
        path: 'fee.hpp',
        code: '#ifndef L3_DUP_FEE_HPP\n#define L3_DUP_FEE_HPP\nint fee(int weight) {\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n#endif\n',
      },
      {
        path: 'a.cpp',
        code: '#include "fee.hpp"\n#include <iostream>\nint main() {\n    std::cout << fee(5) << \'\\n\';\n}\n',
      },
      {
        path: 'b.cpp',
        code: '#include "fee.hpp"\nint double_fee(int weight) {\n    return 2 * fee(weight);\n}\n',
      },
    ],
    compile: ['a.cpp', 'b.cpp'],
    expectLinkFail: true,
    control: {
      files: [
        {
          path: 'fee.hpp',
          code: '#ifndef L3_DUP_FEE_HPP\n#define L3_DUP_FEE_HPP\nint fee(int weight);\n#endif\n',
        },
        {
          path: 'a.cpp',
          code: '#include "fee.hpp"\n#include <iostream>\nint main() {\n    std::cout << fee(5) << \'\\n\';\n}\n',
        },
        {
          path: 'b.cpp',
          code: '#include "fee.hpp"\nint fee(int weight) {\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n',
        },
      ],
      compile: ['a.cpp', 'b.cpp'],
      runOutput: '4\n',
    },
  },
  {
    // L3 guard-collision unit: the shared macro empties the second header,
    // so its name is not declared; unique macros repair both orders.
    name: 'l3-guard-collision',
    files: [
      {
        path: 'parcels.hpp',
        code: '#ifndef SHARED_SHOP_HPP\n#define SHARED_SHOP_HPP\nint fee(int weight);\n#endif\n',
      },
      {
        path: 'rates.hpp',
        code: '#ifndef SHARED_SHOP_HPP\n#define SHARED_SHOP_HPP\nint express_fee(int weight);\n#endif\n',
      },
      {
        path: 'app.cpp',
        // The includer adds <iostream>; the two project headers are the
        // lesson's, sharing one guard macro.
        code: `#include <iostream>\n${codeFor(lesson, 'l3-guard-collision')}`,
      },
    ],
    compile: ['app.cpp'],
    expectCompileFail: 'app.cpp',
    control: {
      files: [
        {
          path: 'parcels.hpp',
          code: '#ifndef L3_GUARD_PARCELS_HPP\n#define L3_GUARD_PARCELS_HPP\nint fee(int weight);\n#endif\n',
        },
        {
          path: 'rates.hpp',
          code: '#ifndef L3_GUARD_RATES_HPP\n#define L3_GUARD_RATES_HPP\nint express_fee(int weight);\n#endif\n',
        },
        {
          path: 'app.cpp',
          code: '#include "parcels.hpp"\n#include "rates.hpp"\n#include <iostream>\nint fee(int weight) {\n    if (weight <= 5) { return 4; }\n    return 9;\n}\nint express_fee(int weight) {\n    return 2 * fee(weight);\n}\nint main() {\n    std::cout << fee(5) << \' \' << express_fee(5) << \'\\n\';\n}\n',
        },
      ],
      compile: ['app.cpp'],
      runOutput: '4 8\n',
    },
  },
  {
    // L3 transitive-include unit: the loan compiles while <string> arrives
    // first; the control header includes what it uses, so first is safe.
    name: 'l3-transitive-include',
    files: [
      {
        path: 'tag.hpp',
        code: '#ifndef L3_TRANSIT_TAG_HPP\n#define L3_TRANSIT_TAG_HPP\n#include <string>\nstd::string tag_for(int weight);\n#endif\n'.replace('#include <string>\n', ''),
      },
      {
        path: 'app.cpp',
        // The includer adds <iostream>, and the defining unit lands after
        // main; the include order is the lesson's, so the loan still works
        // while <string> arrives first.
        code: `#include <iostream>\n${codeFor(lesson, 'l3-transitive-include')}\nstd::string tag_for(int weight) {\n    if (weight <= 5) { return "S"; }\n    return "L";\n}\n`,
      },
    ],
    compile: ['app.cpp'],
    runOutput: 'L\n',
    control: {
      files: [
        {
          path: 'tag.hpp',
          code: '#ifndef L3_TRANSIT_TAG_HPP\n#define L3_TRANSIT_TAG_HPP\n#include <string>\nstd::string tag_for(int weight);\n#endif\n',
        },
        {
          path: 'app.cpp',
          code: '#include "tag.hpp"\n#include <iostream>\nstd::string tag_for(int weight) {\n    if (weight <= 5) { return "S"; }\n    return "L";\n}\nint main() {\n    std::cout << tag_for(6) << \'\\n\';\n}\n',
        },
      ],
      compile: ['app.cpp'],
      runOutput: 'L\n',
    },
  },
  {
    // L3 using-in-header unit: the directive imports parcels::fee into the
    // includer, so the includer's own fee makes the call ambiguous — refused
    // as taught; the control drops the directive and qualifies the call.
    name: 'l3-using-in-header',
    files: [
      {
        path: 'parcels.hpp',
        code: '#ifndef L3_USING_PARCELS_HPP\n#define L3_USING_PARCELS_HPP\nnamespace parcels {\nint fee(int weight);\n}\nusing namespace parcels;\n#endif\n',
      },
      {
        path: 'app.cpp',
        // The includer adds <iostream>; the colliding definition and the
        // call are the lesson's.
        code: `#include <iostream>\n${codeFor(lesson, 'l3-using-in-header')}`,
      },
    ],
    compile: ['app.cpp'],
    expectCompileFail: 'app.cpp',
    control: {
      files: [
        {
          path: 'parcels.hpp',
          code: '#ifndef L3_USING_PARCELS_HPP\n#define L3_USING_PARCELS_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
        },
        {
          path: 'app.cpp',
          code: '#include "parcels.hpp"\n#include <iostream>\nint parcels::fee(int weight) {\n    if (weight <= 5) { return 4; }\n    return 9;\n}\nint main() {\n    std::cout << parcels::fee(6) << \'\\n\';\n}\n',
        },
      ],
      compile: ['app.cpp'],
      runOutput: '9\n',
    },
  },
  {
    // L4 self-contained unit: the header stands first and the unit compiles.
    name: 'l4-self-contained',
    files: [
      {
        path: 'parcels.hpp',
        code: '#ifndef L4_SELF_PARCELS_HPP\n#define L4_SELF_PARCELS_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
      },
      {
        path: 'parcels.cpp',
        code: '#include "parcels.hpp"\n#include <iostream>\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\n',
      },
      {
        path: 'app.cpp',
        code: '#include "parcels.hpp"\n#include <iostream>\nint main() {\n    std::cout << parcels::fee(5) << \'\\n\';\n}\n',
      },
    ],
    compile: ['parcels.cpp', 'app.cpp'],
    runOutput: '4\n',
  },
  {
    // L4 prose unit: both translation units compile, but the repeated
    // non-inline definition fails when the linker joins them.
    name: 'l4-one-definition-prose',
    files: odrFiles,
    compile: ['calc.cpp', 'app.cpp'],
    expectLinkFail: true,
    control: {
      files: [
        {
          path: 'parcels.hpp',
          code: '#ifndef PARCELS_HPP\n#define PARCELS_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
        },
        {
          path: 'calc.cpp',
          code: '#include "parcels.hpp"\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\n',
        },
        {
          path: 'app.cpp',
          code: '#include "parcels.hpp"\n#include <iostream>\nint main() {\n    std::cout << parcels::fee(6) << \'\\n\';\n}\n',
        },
      ],
      compile: ['calc.cpp', 'app.cpp'],
      runOutput: '9\n',
    },
  },
  {
    // L4 exit-task unit: project A totals weights 0, 5, and 6 to 13.
    name: 'l4-exit-build',
    files: [
      {
        path: 'fee.hpp',
        code: '#ifndef L4_EXIT_FEE_HPP\n#define L4_EXIT_FEE_HPP\nnamespace parcels {\nint fee(int weight);\n}\n#endif\n',
      },
      {
        path: 'parcels.cpp',
        code: '#include "fee.hpp"\nnamespace parcels {\nint fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\n',
      },
      {
        path: 'app.cpp',
        code: '#include "fee.hpp"\n#include <iostream>\nint main() {\n    int total{0};\n    total = total + parcels::fee(0);\n    total = total + parcels::fee(5);\n    total = total + parcels::fee(6);\n    std::cout << total << \'\\n\';\n}\n',
      },
    ],
    compile: ['parcels.cpp', 'app.cpp'],
    runOutput: '13\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Headers lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'headers-snippets-'));

function compileOne(cwd: string, source: string, object: string): boolean {
  const result = spawnSync(
    compiler,
    ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', '-c', source, '-o', object],
    { encoding: 'utf8', timeout: 30_000, cwd },
  );
  return result.error === undefined && result.status === 0;
}

function compileDiagnostic(cwd: string, source: string, object: string): string {
  const result = spawnSync(
    compiler,
    ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', '-c', source, '-o', object],
    { encoding: 'utf8', timeout: 30_000, cwd },
  );
  return result.error?.message ?? result.stderr;
}

function linkAll(cwd: string, objects: string[], binary: string): boolean {
  const result = spawnSync(compiler, [...objects, '-o', binary], { encoding: 'utf8', timeout: 30_000, cwd });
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

function buildAndRun(cwd: string, sources: string[], expected: string): void {
  const objects = sources.map((source, index) => join(cwd, `obj${index}.o`));
  sources.forEach((source, index) => {
    if (!compileOne(cwd, source, objects[index] as string)) {
      throw new Error(`${source}: ${compileDiagnostic(cwd, source, objects[index] as string)}`);
    }
  });
  const binary = join(cwd, 'app');
  if (!linkAll(cwd, objects, binary)) {
    throw new Error(`link failed for ${sources.join(', ')}`);
  }
  const run = runBinary(binary);
  if (!run.ok || run.stdout !== expected) {
    throw new Error(`unexpected result stdout=${run.stdout}, ${run.detail}`);
  }
}

try {
  for (const entry of cases) {
    const cwd = join(directory, entry.name);
    mkdirSync(cwd, { recursive: true });
    writeCase(cwd, entry.files);
    if (entry.expectCompileFail !== undefined) {
      const target = entry.expectCompileFail;
      const object = join(cwd, 'fail.o');
      if (compileOne(cwd, target, object)) {
        throw new Error(`${entry.name}: expected a compile refusal, but it compiled`);
      }
      console.log(`ok ${entry.name} (rejected as taught)`);
      if (entry.control !== undefined) {
        const controlDir = join(cwd, 'control');
        mkdirSync(controlDir, { recursive: true });
        writeCase(controlDir, entry.control.files);
        try {
          buildAndRun(controlDir, entry.control.compile, entry.control.runOutput);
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
        if (!compileOne(cwd, source, objects[index] as string)) {
          throw new Error(`${entry.name}: ${source} should compile: ${compileDiagnostic(cwd, source, objects[index] as string)}`);
        }
      });
      console.log(`ok ${entry.name} (every unit compiles)`);
      const binary = join(cwd, 'app');
      if (linkAll(cwd, objects, binary)) {
        throw new Error(`${entry.name}: expected a link failure, but it linked`);
      }
      console.log(`ok ${entry.name} (link fails as taught)`);
      if (entry.control !== undefined) {
        const controlDir = join(cwd, 'control');
        mkdirSync(controlDir, { recursive: true });
        writeCase(controlDir, entry.control.files);
        try {
          buildAndRun(controlDir, entry.control.compile, entry.control.runOutput);
        } catch (error: unknown) {
          throw new Error(`${entry.name} control: ${error instanceof Error ? error.message : String(error)}`);
        }
        console.log(`ok ${entry.name} control`);
      }
      continue;
    }
    buildAndRun(cwd, entry.compile, entry.runOutput ?? '');
    console.log(`ok ${entry.name}`);
    if (entry.control !== undefined) {
      const controlDir = join(cwd, 'control');
      mkdirSync(controlDir, { recursive: true });
      writeCase(controlDir, entry.control.files);
      buildAndRun(controlDir, entry.control.compile, entry.control.runOutput);
      console.log(`ok ${entry.name} control`);
    }
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
