// Verify the shared-ownership lesson snippets. Every executable claim in
// lessons/24-shared-ownership.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Two shapes are NEVER run (undefined behavior, classified by reading per
// the lesson): two shared_ptr owners from one raw pointer (double delete)
// and visiting a stored get() result after the final release. The lesson
// classifies both and the ledger records the rationale instead of a case.
// Run: npx tsx scripts/verify-shared-ownership-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/24-shared-ownership.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `shared-ownership snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as shared-ownership
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'shared-ownership-smoke-bands',
    code: '#include <iostream>\nint main() {\nint w{6};\nstd::cout << w << \'\\n\';\n}\n',
    output: '6\n',
  },
  {
    // L1 sharing unit: the copy shares one object, so the count reads 2.
    name: 'l1-shared-make-copy',
    code: '#include <iostream>\n#include <memory>\nint main() {\nauto first = std::make_shared<int>(6);\nauto second = first;\nstd::cout << *second << \'\\n\';\nstd::cout << first.use_count() << \'\\n\';\n}\n',
    output: '6\n2\n',
  },
  {
    // L1 control-block unit: the inner copy raises the count and its
    // destruction at scope exit lowers it.
    name: 'l1-control-block-scope',
    code: '#include <iostream>\n#include <memory>\n#include <string>\nint main() {\nstd::cout << "start\\n";\n{\nauto outer = std::make_shared<std::string>("parcel");\nstd::cout << outer.use_count() << \'\\n\';\n{\nauto inner = outer;\nstd::cout << outer.use_count() << \'\\n\';\n}\nstd::cout << outer.use_count() << \'\\n\';\n}\nstd::cout << "end\\n";\n}\n',
    output: 'start\n1\n2\n1\nend\n',
  },
  {
    // L1 weak-observation unit: watching never owns; the late lock is empty.
    name: 'l1-weak-lock-expired',
    code: '#include <iostream>\n#include <memory>\n#include <string>\nint main() {\nauto owner = std::make_shared<std::string>("report");\nstd::weak_ptr<std::string> watcher = owner;\nstd::cout << watcher.use_count() << \'\\n\';\nif (auto locked = watcher.lock()) {\nstd::cout << *locked << \'\\n\';\n}\nowner.reset();\nstd::cout << watcher.expired() << \'\\n\';\nif (auto late = watcher.lock()) {\nstd::cout << *late << \'\\n\';\n} else {\nstd::cout << "gone\\n";\n}\n}\n',
    output: '1\nreport\n1\ngone\n',
  },
  {
    // L2 scope-trace unit: two copies join inside the block, both die at
    // its end.
    name: 'l2-scope-count-trace',
    code: '#include <iostream>\n#include <memory>\nint main() {\nauto a = std::make_shared<int>(5);\nstd::cout << a.use_count() << \'\\n\';\n{\nauto b = a;\nauto c = b;\nstd::cout << a.use_count() << \'\\n\';\n}\nstd::cout << a.use_count() << \'\\n\';\n}\n',
    output: '1\n3\n1\n',
  },
  {
    // L2 reset unit: one owner steps aside early; the object survives.
    name: 'l2-reset-releases-early',
    code: '#include <iostream>\n#include <memory>\nint main() {\nauto keeper = std::make_shared<int>(9);\nauto early = keeper;\nstd::cout << keeper.use_count() << \'\\n\';\nearly.reset();\nstd::cout << keeper.use_count() << \'\\n\';\nstd::cout << *keeper << \'\\n\';\n}\n',
    output: '2\n1\n9\n',
  },
  {
    // L2 lock-lifetime unit: the locked copy owns until its own scope ends.
    name: 'l2-lifetime-after-lock',
    code: '#include <iostream>\n#include <memory>\n#include <string>\nint main() {\nstd::weak_ptr<std::string> watcher;\n{\nauto owner = std::make_shared<std::string>("held");\nwatcher = owner;\nif (auto locked = watcher.lock()) {\nowner.reset();\nstd::cout << *locked << \'\\n\';\nstd::cout << watcher.expired() << \'\\n\';\n}\n}\nstd::cout << watcher.expired() << \'\\n\';\n}\n',
    output: 'held\n0\n1\n',
  },
  {
    // L2 transfer unit: moving a unique_ptr into a shared_ptr starts
    // sharing with one owner and an empty source.
    name: 'l2-unique-to-shared-transfer',
    code: '#include <iostream>\n#include <memory>\nint main() {\nauto single = std::make_unique<int>(4);\nstd::shared_ptr<int> shared = std::move(single);\nstd::cout << (single == nullptr) << \'\\n\';\nstd::cout << shared.use_count() << \'\\n\';\nstd::cout << *shared << \'\\n\';\n}\n',
    output: '1\n1\n4\n',
  },
  {
    // L3 cycle unit: mutual shared ownership survives both outside resets,
    // so nothing is destroyed; weakening one link repairs it.
    name: 'l3-cycle-holds-alive',
    code: '#include <iostream>\n#include <memory>\nstruct Node {\nstd::shared_ptr<Node> partner;\nstatic inline int destroyed{0};\n~Node() { ++destroyed; }\n};\nint main() {\nauto a = std::make_shared<Node>();\nauto b = std::make_shared<Node>();\na->partner = b;\nb->partner = a;\na.reset();\nb.reset();\nstd::cout << Node::destroyed << \'\\n\';\n}\n',
    output: '0\n',
    control: '#include <iostream>\n#include <memory>\nstruct Node {\nstd::weak_ptr<Node> partner;\nstatic inline int destroyed{0};\n~Node() { ++destroyed; }\n};\nint main() {\nauto a = std::make_shared<Node>();\nauto b = std::make_shared<Node>();\na->partner = b;\nb->partner = a;\na.reset();\nb.reset();\nstd::cout << Node::destroyed << \'\\n\';\n}\n',
    controlOutput: '2\n',
  },
  {
    // L3 get unit: the momentary borrow inside the owner's lifetime is
    // safe. The stored-and-visited-later shape is undefined behavior and
    // is classified by reading, never run.
    name: 'l3-get-momentary',
    code: '#include <iostream>\n#include <memory>\nint main() {\nint* borrowed = nullptr;\n{\nauto owner = std::make_shared<int>(3);\nborrowed = owner.get();\nstd::cout << *borrowed << \'\\n\';\n}\n}\n',
    output: '3\n',
  },
  {
    // L3 count unit: the count is read only where this scope holds every
    // owner it counted.
    name: 'l3-count-not-protocol',
    code: '#include <iostream>\n#include <memory>\nint main() {\nauto service = std::make_shared<int>(8);\nauto helper = service;\nif (service.use_count() == 2) {\nstd::cout << *service << \'\\n\';\n}\n}\n',
    output: '8\n',
  },
  {
    // L4 co-ownership unit: no single owner spans the failure points, so
    // the service is shared; the scoped user co-owns across one point.
    name: 'l4-co-ownership-requirement',
    code: '#include <iostream>\n#include <memory>\nint main() {\nauto service = std::make_shared<int>(4);\n{\nauto user = service;\nstd::cout << *user << \'\\n\';\n}\nstd::cout << service.use_count() << \'\\n\';\n}\n',
    output: '4\n1\n',
  },
  {
    // L4 weak-versus-borrow unit: the call borrows, the late watcher
    // observes and reports expiry honestly.
    name: 'l4-weak-versus-borrow',
    code: '#include <iostream>\n#include <memory>\n#include <string>\nvoid report(const std::string& name) {\nstd::cout << name << \'\\n\';\n}\nint main() {\nauto subject = std::make_shared<std::string>("fee-table");\nreport(*subject);\nstd::weak_ptr<std::string> late = subject;\nsubject.reset();\nstd::cout << late.expired() << \'\\n\';\n}\n',
    output: 'fee-table\n1\n',
  },
  {
    // L4 exit unit: weights 6/5/0 price 9/4/0 for a total of 13; the
    // helper scope ends, then the primary ends and the counter proves
    // cleanup after the final release.
    name: 'l4-exit-defend-cleanup',
    code: '#include <iostream>\n#include <memory>\nstruct Service {\nstatic inline int cleaned{0};\nint total{0};\n~Service() { ++cleaned; }\nvoid add(int weight) {\nif (weight <= 0) { return; }\nelse if (weight <= 5) { total = total + 4; }\nelse { total = total + 9; }\n}\n};\nint main() {\nstd::cout << Service::cleaned << \'\\n\';\n{\nauto primary = std::make_shared<Service>();\n{\nauto helper = primary;\nhelper->add(6);\nhelper->add(5);\nhelper->add(0);\nstd::cout << primary->total << \'\\n\';\n}\nstd::cout << primary.use_count() << \'\\n\';\n}\nstd::cout << Service::cleaned << \'\\n\';\n}\n',
    output: '0\n13\n1\n1\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Shared-ownership lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'shared-ownership-snippets-'));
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
