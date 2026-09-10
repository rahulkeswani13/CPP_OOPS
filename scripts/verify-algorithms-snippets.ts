// Verify the algorithms lesson snippets. Every executable claim in
// lessons/20-algorithms.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Dangling captures, dangling views, and invalidated references are NEVER
// run (using them is undefined behavior): only their repairs have cases,
// and the lesson records the classification rationale.
// Run: npm run verify:algorithms (second half).
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/20-algorithms.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `algorithms snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Content authors extend this list as algorithms
// units land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'algorithms-smoke-fee',
    code: '#include <iostream>\nint main() {\nint fee{4};\nstd::cout << fee << \'\\n\';\n}\n',
    output: '4\n',
  },
  {
    // L1 range unit: the walk visits rope then tent, never end.
    name: 'l1-range-walk',
    code: '#include <iostream>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint main() {\n    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}};\n    for (auto it = cart.begin(); it != cart.end(); ++it) {\n        std::cout << it->name << \'\\n\';\n    }\n}\n',
    output: 'rope\ntent\n',
  },
  {
    // L1 operations unit: one step from begin lands on the second element.
    name: 'l1-iterator-step',
    code: '#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> weights{2, 5, 6};\n    auto it = weights.begin();\n    ++it;\n    std::cout << *it << \'\\n\';\n}\n',
    output: '5\n',
  },
  {
    // L1 find/count/sort unit: two 6s tallied, then the range ordered.
    name: 'l1-count-sort',
    code: '#include <algorithm>\n#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> weights{2, 6, 5, 6};\n    std::cout << std::count(weights.begin(), weights.end(), 6) << \'\\n\';\n    std::sort(weights.begin(), weights.end());\n    std::cout << weights.front() << weights.back() << \'\\n\';\n}\n',
    output: '2\n26\n',
  },
  {
    // L1 comparator unit: strict < orders the cart rope-first.
    name: 'l1-strict-comparator',
    code: '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint main() {\n    std::vector<Item> cart{{"tent", 6, 1}, {"rope", 2, 3}};\n    std::sort(cart.begin(), cart.end(), [](const Item& a, const Item& b) { return a.weight < b.weight; });\n    std::cout << cart[0].name << \'\\n\';\n}\n',
    output: 'rope\n',
  },
  {
    // L1 lambda unit: the by-value copy freezes limit at 5.
    name: 'l1-capture-value',
    code: '#include <iostream>\nint main() {\n    int limit{5};\n    auto cheap = [limit](int w) { return w <= limit; };\n    limit = 1;\n    std::cout << cheap(4) << \'\\n\';\n}\n',
    output: '1\n',
  },
  {
    // L1 lookup-insertion unit: bracket-asking inserts tent with value 0.
    name: 'l1-bracket-inserts',
    code: '#include <iostream>\n#include <map>\n#include <string>\nint main() {\n    std::map<std::string, int> idx{{"rope", 0}};\n    idx["tent"];\n    std::cout << idx.size() << \'\\n\';\n}\n',
    output: '2\n',
  },
  {
    // L1 view unit: the view over the live owner spans all 7 characters.
    name: 'l1-view-live',
    code: '#include <iostream>\n#include <string>\n#include <string_view>\nint main() {\n    std::string name{"parcels"};\n    std::string_view tag{name};\n    std::cout << tag.size() << \' \' << tag.substr(0, 3) << \'\\n\';\n}\n',
    output: '7 par\n',
  },
  {
    // L2 find_if unit: rope fails, tent is the first pass, stove unvisited.
    name: 'l2-find-if-result',
    code: '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }\nint main() {\n    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}, {"stove", 6, 2}};\n    auto it = std::find_if(cart.begin(), cart.end(), [](const Item& i) { return i.weight > 5; });\n    std::cout << it->name << \' \' << fee(it->weight) << \'\\n\';\n}\n',
    output: 'tent 9\n',
  },
  {
    // L2 capture unit: both additions accumulate through the borrow.
    name: 'l2-capture-reference',
    code: '#include <iostream>\nint main() {\n    int total{0};\n    auto add = [&total](int w) { total = total + w; };\n    add(4);\n    add(9);\n    std::cout << total << \'\\n\';\n}\n',
    output: '13\n',
  },
  {
    // L2 find-vs-bracket unit: probe is clean, bracket inserts.
    name: 'l2-find-vs-bracket',
    code: '#include <iostream>\n#include <map>\n#include <string>\nint main() {\n    std::map<std::string, int> idx{{"rope", 0}};\n    auto it = idx.find("tent");\n    std::cout << (it == idx.end()) << \' \' << idx.size() << \'\\n\';\n    std::cout << idx["tent"] << \' \' << idx.size() << \'\\n\';\n}\n',
    output: '1 1\n0 2\n',
  },
  {
    // L2 erase-remove unit: the zero-qty row drops, order kept.
    name: 'l2-erase-remove',
    code: '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint main() {\n    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 0}, {"stove", 6, 2}};\n    cart.erase(std::remove_if(cart.begin(), cart.end(), [](const Item& i) { return i.qty == 0; }), cart.end());\n    std::cout << cart.size() << \' \' << cart[0].name << cart[1].name << \'\\n\';\n}\n',
    output: '2 ropestove\n',
  },
  {
    // L3 invalidation unit: the broken hold-across-growth is classified by
    // reading and never run. Only the reserved repair executes.
    name: 'l3-invalidation-repair',
    code: '#include <iostream>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint main() {\n    std::vector<Item> cart{{"rope", 2, 3}};\n    cart.reserve(200);\n    const Item& first = cart[0];\n    for (int i = 0; i < 100; ++i) { cart.push_back({"x", 1, 1}); }\n    std::cout << first.name << \'\\n\';\n}\n',
    output: 'rope\n',
  },
  {
    // L3 dangling-capture unit: the borrowing return is classified by
    // reading and never called. Only the by-value repair executes.
    name: 'l3-capture-value-repair',
    code: '#include <iostream>\nint main() {\n    int rate{4};\n    auto price = [rate](int w) { return w * rate; };\n    std::cout << price(2) << \'\\n\';\n}\n',
    output: '8\n',
  },
  {
    // L3 comparator unit: the >= variant is classified by reading (it voids
    // the guarantee). Only the strict repair executes.
    name: 'l3-strict-repair',
    code: '#include <algorithm>\n#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> w{1, 2, 3, 2};\n    std::sort(w.begin(), w.end(), [](int a, int b) { return a > b; });\n    std::cout << w[0] << w[3] << \'\\n\';\n}\n',
    output: '31\n',
  },
  {
    // L3 insertion unit: find probes the miss and the size stays 1.
    name: 'l3-find-probe',
    code: '#include <iostream>\n#include <map>\n#include <string>\nint main() {\n    std::map<std::string, int> idx{{"rope", 3}};\n    auto it = idx.find("tent");\n    std::cout << (it == idx.end()) << \' \' << idx.size() << \'\\n\';\n}\n',
    output: '1 1\n',
  },
  {
    // L3 insertion-const unit: bracket-asking through a const map is refused
    // at compile; the find control answers honestly.
    name: 'l3-const-bracket-rejects',
    code: '#include <map>\n#include <string>\nint probe(const std::map<std::string, int>& idx, const std::string& k) { return idx[k]; }\nint main() {\n    std::map<std::string, int> idx{{"rope", 0}};\n    return probe(idx, "tent");\n}\n',
    rejects: true,
    control: '#include <iostream>\n#include <map>\n#include <string>\nint probe(const std::map<std::string, int>& idx, const std::string& k) {\n    auto it = idx.find(k);\n    return it == idx.end() ? -1 : it->second;\n}\nint main() {\n    std::map<std::string, int> idx{{"rope", 0}};\n    std::cout << probe(idx, "rope") << probe(idx, "tent") << \'\\n\';\n}\n',
    controlOutput: '0-1\n',
  },
  {
    // L3 hidden-copies unit: borrowing loop totals 4 + 9 through fee bands.
    name: 'l3-borrow-total',
    code: '#include <iostream>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }\nint total(const std::vector<Item>& cart) {\n    int sum{0};\n    for (const auto& item : cart) { sum = sum + fee(item.weight); }\n    return sum;\n}\nint main() {\n    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}};\n    std::cout << total(cart) << \'\\n\';\n}\n',
    output: '13\n',
  },
  {
    // L4 container-choice unit: unique ordered keys with direct lookup.
    name: 'l4-map-choice',
    code: '#include <iostream>\n#include <map>\n#include <string>\nint main() {\n    std::map<std::string, int> fee_by_sku{{"rope", 4}, {"tent", 9}};\n    fee_by_sku["stove"] = 9;\n    std::cout << fee_by_sku.size() << \' \' << fee_by_sku["tent"] << \'\\n\';\n}\n',
    output: '3 9\n',
  },
  {
    // L4 complexity unit: one count_if pass, O(n) worst-case, finds 2.
    name: 'l4-count-once',
    code: '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint heavies(const std::vector<Item>& cart) {\n    return static_cast<int>(std::count_if(cart.begin(), cart.end(), [](const Item& i) { return i.weight > 5; }));\n}\nint main() {\n    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}, {"stove", 6, 2}};\n    std::cout << heavies(cart) << \'\\n\';\n}\n',
    output: '2\n',
  },
  {
    // L4 exit unit: (fee, name) order on the copy, unique reorder set.
    name: 'l4-exit-report',
    code: '#include <algorithm>\n#include <iostream>\n#include <set>\n#include <string>\n#include <vector>\nstruct Item { std::string name; int weight; int qty; };\nint fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }\nbool before(const Item& a, const Item& b) {\n    if (fee(a.weight) != fee(b.weight)) { return fee(a.weight) < fee(b.weight); }\n    return a.name < b.name;\n}\nint main() {\n    std::vector<Item> cart{{"tent", 6, 0}, {"rope", 2, 3}, {"stove", 6, 2}, {"lamp", 1, 0}};\n    std::vector<Item> sorted{cart};\n    std::sort(sorted.begin(), sorted.end(), before);\n    std::set<std::string> names{};\n    for (const auto& item : cart) { if (item.qty == 0) { names.insert(item.name); } }\n    for (const auto& item : sorted) { std::cout << item.name << \' \'; }\n    std::cout << names.size() << \'\\n\';\n}\n',
    output: 'lamp rope stove tent 2\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Algorithms lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'algorithms-snippets-'));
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
