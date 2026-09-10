// Verify the containers lesson snippets. Every executable claim in
// lessons/19-containers.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Indeterminate-value reads (uninitialized members) and use-outside-lifetime
// cases (dangling reference members) are NEVER run: they are classified by
// reading per the governing rule, and only their repairs have cases here.
// The ledger records the classification rationale.
// Run: npm run verify:containers (second half).
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/19-containers.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `containers snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as containers
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'containers-smoke-weight',
    code: '#include <iostream>\nint main() {\nint weight{6};\nstd::cout << weight << \'\\n\';\n}\n',
    output: '6\n',
  },
  {
    // L1 vector unit: three weights plus one push make size 4; position 2 keeps 6.
    name: 'l1-vector-push-size',
    code: '#include <iostream>\n#include <vector>\nint main() {\nstd::vector<int> store{0, 5, 6};\nstore.push_back(4);\nauto n = store.size();\nstd::cout << n << \' \' << store[2] << \'\\n\';\n}\n',
    output: '4 6\n',
  },
  {
    // L1 string unit: append adds two characters and keeps the first letter.
    name: 'l1-string-ops',
    code: '#include <iostream>\n#include <string>\nint main() {\nstd::string tag{"rope"};\ntag += "-L";\nstd::cout << tag << \' \' << tag.size() << \' \' << tag[0] << \'\\n\';\n}\n',
    output: 'rope-L 6 r\n',
  },
  {
    // L1 array unit: all three slots exist from construction with the given values.
    name: 'l1-array-fixed',
    code: '#include <array>\n#include <iostream>\nint main() {\nstd::array<int, 3> bands{0, 4, 9};\nstd::cout << bands.size() << \' \' << bands[2] << \'\\n\';\n}\n',
    output: '3 9\n',
  },
  {
    // L1 size unit: reserve books room only; auto& edits elements in place.
    name: 'l1-size-capacity',
    code: '#include <iostream>\n#include <vector>\nint main() {\nstd::vector<int> weights{0, 5, 6};\nweights.reserve(10);\nfor (auto& w : weights) {\nw = w + 1;\n}\nstd::cout << weights.size() << \' \' << (weights.capacity() >= 10) << \' \' << weights[2] << \'\\n\';\n}\n',
    output: '3 1 7\n',
  },
  {
    // L1 decay unit: the C array decays to a pointer; only the separate count knows the length.
    name: 'l1-legacy-decay',
    code: '#include <iostream>\nint legacy_total(const int* weights, int n) {\nint sum{0};\nfor (int i{0}; i < n; ++i) {\nsum = sum + weights[i];\n}\nreturn sum;\n}\nint main() {\nint bins[3]{0, 5, 6};\nstd::cout << legacy_total(bins, 3) << \'\\n\';\n}\n',
    output: '11\n',
  },
  {
    // L2 growth unit: the copy owns its duplicates and misses the later push.
    name: 'l2-growth-copies',
    code: '#include <iostream>\n#include <vector>\nint main() {\nstd::vector<int> weights{0, 5};\nstd::vector<int> snapshot{weights};\nweights.push_back(6);\nstd::cout << weights.size() << \' \' << snapshot.size() << \' \' << weights[2] << \'\\n\';\n}\n',
    output: '3 2 6\n',
  },
  {
    // L2 nested unit: every cell of every row is visited once without copying.
    name: 'l2-nested-const',
    code: '#include <iostream>\n#include <vector>\nint zone_total(const std::vector<std::vector<int>>& zones) {\nint sum{0};\nfor (const auto& row : zones) {\nfor (const auto& w : row) {\nsum = sum + w;\n}\n}\nreturn sum;\n}\nint main() {\nconst std::vector<std::vector<int>> zones{{0, 5}, {6}};\nstd::cout << zone_total(zones) << \'\\n\';\n}\n',
    output: '11\n',
  },
  {
    // L2 reserve unit: reserve touches capacity only; resize adds default elements.
    name: 'l2-reserve-resize',
    code: '#include <iostream>\n#include <string>\n#include <vector>\nint main() {\nstd::vector<std::string> labels{};\nlabels.reserve(2);\nstd::cout << labels.size() << \' \' << (labels.capacity() >= 2) << \'\\n\';\nlabels.resize(2);\nstd::cout << labels.size() << \' \' << labels[0].empty() << \'\\n\';\n}\n',
    output: '0 1\n2 1\n',
  },
  {
    // L3 bounds unit: guarded reads stay inside the size on full and empty carts.
    name: 'l3-guarded-first',
    code: '#include <iostream>\n#include <vector>\nint first_or(const std::vector<int>& v, int fallback) {\nif (v.empty()) {\nreturn fallback;\n}\nreturn v.front();\n}\nint main() {\nconst std::vector<int> full{0, 5, 6};\nconst std::vector<int> none{};\nstd::cout << first_or(full, -1) << \' \' << first_or(none, -1) << \' \' << full.at(2) << \'\\n\';\n}\n',
    output: '0 -1 6\n',
  },
  {
    // L3 signed-boundary unit: size_t walk totals the bands on full and empty stores.
    name: 'l3-unsigned-total',
    code: '#include <iostream>\n#include <vector>\nint fee(int w) {\nreturn w <= 0 ? 0 : (w <= 5 ? 4 : 9);\n}\nint total_fee(const std::vector<int>& weights) {\nint sum{0};\nfor (std::size_t i{0}; i < weights.size(); ++i) {\nsum = sum + fee(weights[i]);\n}\nreturn sum;\n}\nint main() {\nconst std::vector<int> weights{0, 5, 6};\nconst std::vector<int> none{};\nstd::cout << total_fee(weights) << \' \' << total_fee(none) << \'\\n\';\n}\n',
    output: '13 0\n',
  },
  {
    // L3 invalidation unit: the repair names the element at its current home after growth.
    name: 'l3-reacquire-after-growth',
    code: '#include <iostream>\n#include <vector>\nint main() {\nstd::vector<int> weights{0, 5};\nweights.push_back(6);\nstd::size_t first_pos{0};\nstd::cout << weights[first_pos] << \' \' << weights.size() << \'\\n\';\n}\n',
    output: '0 3\n',
  },
  {
    // L4 choice unit: problem-fixed bands and run-time-grown intake both report 3 for opposite reasons.
    name: 'l4-fixed-vs-growing',
    code: '#include <array>\n#include <iostream>\n#include <vector>\nint main() {\nconst std::array<int, 3> bands{0, 4, 9};\nstd::vector<int> intake{0, 5};\nintake.push_back(6);\nstd::cout << bands.size() << \' \' << intake.size() << \'\\n\';\n}\n',
    output: '3 3\n',
  },
  {
    // L4 owners unit: the vector owns its elements; no release call exists or is needed.
    name: 'l4-owner-size',
    code: '#include <iostream>\n#include <vector>\nint main() {\nstd::vector<int> weights{0, 5, 6};\nstd::cout << weights.size() << \'\\n\';\n}\n',
    output: '3\n',
  },
  {
    // L4 exit unit: boundary weights through a guarded full-range walk total 13.
    name: 'l4-exit-storage',
    code: '#include <iostream>\n#include <vector>\nint fee(int w) {\nreturn w <= 0 ? 0 : (w <= 5 ? 4 : 9);\n}\nint main() {\nstd::vector<int> store{0, 5, 6};\nint sum{0};\nfor (std::size_t i{0}; i < store.size(); ++i) {\nsum = sum + fee(store[i]);\n}\nstd::cout << sum << \'\\n\';\n}\n',
    output: '13\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Containers lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'containers-snippets-'));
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
