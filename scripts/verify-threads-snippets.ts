// Verify the threads lesson snippets. Every executable claim in
// lessons/31-threads.md is compiled and run here so quiz answers are
// executed, not trusted.
// Data races, deadlocks, detached borrows, and unwinding past a joinable
// thread are NEVER run (races are undefined behavior, deadlocks hang,
// detached borrows read dead memory, joinable unwinding terminates):
// they are classified by rule in the lesson diagnoses and recorded in the
// Module 20 ledger rows. Only defined joined-and-locked programs run here.
// Timing is never asserted: every case pins an exact deterministic output
// produced by join/lock ordering, never by speed.
// Run: node --import tsx scripts/verify-threads-snippets.ts
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { codeFor, loadLesson } from './lib/lesson-code.ts';

const lesson = loadLesson('lessons/31-threads.md');

// Executable-claim cases. Each entry compiles and runs locally during
// authoring; each pins the exact output its lesson unit teaches.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the threaded compiler path works (jthread + join).
    name: 'threads-smoke-join',
    code: '#include <iostream>\n#include <thread>\nint main() {\n    int slot{0};\n    std::jthread worker([](int& out) { out = 7; }, std::ref(slot));\n    worker.join();\n    std::cout << slot << \'\\n\';\n}\n',
    output: '7\n',
  },
  {
    // L1 jthread unit: join waits for the worker's write.
    name: 'l1-jthread-joins-itself',
    code: codeFor(lesson, 'l1-jthread-joins-itself'),
    output: '7\n',
  },
  {
    // L1 lifetime unit: the borrowed flag outlives the join.
    name: 'l1-join-lifetime-flag',
    code: '#include <iostream>\n#include <thread>\nint main() {\n    int ready{0};\n    std::jthread worker([](int& flag) { flag = 1; }, std::ref(ready));\n    worker.join();\n    std::cout << ready << \'\\n\';\n}\n',
    output: '1\n',
  },
  {
    // L1 partition unit: disjoint ranges price {0,4,9} and {4,9,4}.
    name: 'l1-disjoint-partitions',
    code: codeFor(lesson, 'l1-disjoint-partitions'),
    output: '13 17\n',
  },
  {
    // L1 lock_guard unit: two guarded updates serialize to 30.
    name: 'l1-locked-add',
    code: '#include <iostream>\n#include <mutex>\nint main() {\n    std::mutex guard;\n    int total{0};\n    {\n        std::lock_guard<std::mutex> hold(guard);\n        total = total + 13;\n    }\n    {\n        std::lock_guard<std::mutex> hold(guard);\n        total = total + 17;\n    }\n    std::cout << total << \'\\n\';\n}\n',
    output: '30\n',
  },
  {
    // L1 unique_lock unit: deferred lock still guards the update.
    name: 'l1-unique-defer',
    code: '#include <iostream>\n#include <mutex>\nint main() {\n    std::mutex guard;\n    int total{0};\n    std::unique_lock<std::mutex> hold(guard, std::defer_lock);\n    hold.lock();\n    total = total + 30;\n    hold.unlock();\n    std::cout << total << \'\\n\';\n}\n',
    output: '30\n',
  },
  {
    // L1 scoped_lock unit: one hold over two mutexes guards one update.
    name: 'l1-scoped-two',
    code: '#include <iostream>\n#include <mutex>\nint main() {\n    std::mutex ma;\n    std::mutex mb;\n    int total{0};\n    {\n        std::scoped_lock hold(ma, mb);\n        total = total + 30;\n    }\n    std::cout << total << \'\\n\';\n}\n',
    output: '30\n',
  },
  {
    // L1 legacy unit: explicit join orders the write before the read.
    name: 'l1-legacy-thread-manual-join',
    code: codeFor(lesson, 'l1-legacy-thread-manual-join'),
    output: '4\n',
  },
  {
    // L2 join-visibility unit: the write is seen after join returns.
    name: 'l2-join-orders-memory',
    code: codeFor(lesson, 'l2-join-orders-memory'),
    output: '9\n',
  },
  {
    // L2 same-mutex unit: two guarded adds from workers total 30.
    name: 'l2-lock-orders-holders',
    code: codeFor(lesson, 'l2-lock-orders-holders'),
    output: '30\n',
  },
  {
    // L2 partition-trace unit: joined slots combine to 30.
    name: 'l2-partition-trace',
    code: codeFor(lesson, 'l2-partition-trace'),
    output: '30\n',
  },
  {
    // L2 aggregation unit: three guarded worker updates total 30.
    name: 'l2-locked-aggregation',
    code: codeFor(lesson, 'l2-locked-aggregation'),
    output: '30\n',
  },
  {
    // L4 exit unit: the report shape prints both partitions and the total.
    name: 'l4-exit-report',
    code: '#include <iostream>\n#include <mutex>\n#include <thread>\n#include <vector>\nint fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }\nint main() {\n    std::vector<int> weights{0, 5, 6, 3, 9, 5};\n    std::vector<int> parts(2, 0);\n    auto price = [&](std::size_t f, std::size_t l, int& s) {\n        for (std::size_t i{f}; i < l; ++i) s = s + fee(weights[i]);\n    };\n    std::jthread a([&](std::stop_token) { price(0, 3, parts[0]); });\n    std::jthread b([&](std::stop_token) { price(3, 6, parts[1]); });\n    a.join();\n    b.join();\n    std::mutex guard;\n    int total{0};\n    {\n        std::lock_guard<std::mutex> hold(guard);\n        total = parts[0] + parts[1];\n    }\n    std::cout << parts[0] << \' \' << parts[1] << \' \' << total << \'\\n\';\n}\n',
    output: '13 17 30\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Threads lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'threads-snippets-'));
try {
  for (const entry of cases) {
    const source = join(directory, `${entry.name}.cpp`);
    const binary = join(directory, entry.name);
    writeFileSync(source, entry.code.replaceAll('__SNIPPET_TMP__', directory));
    const compilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', '-pthread', source, '-o', binary], { encoding: 'utf8', timeout: 30_000 });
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
        const controlCompilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', '-pthread', controlSource, '-o', controlBinary], { encoding: 'utf8', timeout: 30_000 });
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
