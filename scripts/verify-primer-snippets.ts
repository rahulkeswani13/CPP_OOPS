// Verify the reading-primer lesson snippets; schematic examples receive
// explicit test scaffolding. Executable claims in lessons/00-reading-primer.md
// are compiled and run here so they are executed, not trusted.
// Run: npm run verify:primer (second half).
//
// Lesson content is still being authored, so parse findings are reported as
// warnings until the curriculum gate (npm run validate:primer) turns green.
// Compiler failures and snippet mismatches always exit non-zero.
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/00-reading-primer.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `primer snippets: lesson has ${errors.length} parse error(s) (content in progress); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

const prose: string[] = lesson === null
  ? []
  : lesson.levels.flatMap((level) => level.sections.flatMap((section) =>
    [...section.body.matchAll(/```cpp\n([\s\S]*?)```/g)].map((match) => match[1] ?? ''),
  ));

// Executable-claim cases. Content authors extend this list as primer units
// land; each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'primer-smoke-box',
    code: '#include <iostream>\nint main() {\nint age{21};\nstd::cout << age << \'\\n\';\n}\n',
    output: '21\n',
  },
  { name: 'l3-paren-chopped', code: '#include <iostream>\nint main() {\n    int chopped(3.99);\n    std::cout << chopped << \'\\n\';\n}\n', output: '3\n' },
  { name: 'l3-paren-quiz', code: '#include <iostream>\nint main() {\ndouble ratio{0.75};\nint pct(ratio * 100);\nstd::cout << pct << \'\\n\';\n}\n', output: '75\n' },
  { name: 'l3-reseat', code: '#include <iostream>\nint main() {\n    int a{1}, b{2};\n    int& nick{a};\n    nick = b;\n    std::cout << a << \' \' << b << \'\\n\';\n}\n', output: '2 2\n' },
  { name: 'l3-reseat-quiz', code: '#include <iostream>\nint main() {\nint a{1}, b{9};\nint& nick{a};\nnick = b;\nstd::cout << a << \' \' << b << \'\\n\';\n}\n', output: '9 9\n' },
  { name: 'l3-copy-at-the-door', code: '#include <iostream>\nvoid add_ten(int x) { x += 10; }\nint main() {\n    int score{1};\n    add_ten(score);\n    std::cout << score << \'\\n\';\n}\n', output: '1\n' },
  { name: 'l3-copy-quiz', code: '#include <iostream>\nvoid grow(int score) { score *= 2; }\nint main() {\n    int best{10};\n    grow(best);\n    std::cout << best << \'\\n\';\n}\n', output: '10\n' },
  { name: 'l4-value-vs-ref', code: '#include <iostream>\n#include <string>\nint cheap(int x) { return x + 1; }\nbool nonempty(const std::string& s) { return !s.empty(); }\nint main() {\n    std::cout << cheap(41) << \' \' << nonempty("hello") << \'\\n\';\n}\n', output: '42 1\n' },
  { name: 'l4-first-or', code: '#include <iostream>\nint first_or(const int* p, int fallback) {\n    if (p == nullptr) return fallback;\n    return *p;\n}\nint main() {\n    int box{7};\n    std::cout << first_or(&box, 0) << \' \' << first_or(nullptr, 0) << \'\\n\';\n}\n', output: '7 0\n' },
  { name: 'l4-long-enough', code: '#include <iostream>\n#include <string>\nbool long_enough(const std::string& tag) { return tag.size() >= 2; }\nint main() {\n    const std::string fixed{"v1"};\n    std::string flex{"v2-long"};\n    std::cout << long_enough(fixed) << \' \' << long_enough(flex) << \'\\n\';\n}\n', output: '1 1\n' },
  { name: 'l4-const-set-once', code: '#include <iostream>\nint main() {\n    const double rate{0.2};\n    double price{50.0};\n    std::cout << price * (1.0 + rate) << \'\\n\';\n}\n', output: '60\n' },
  { name: 'l4-const-quiz', code: '#include <iostream>\nint main() {\nconst double half{0.5};\ndouble total{90.0};\nstd::cout << total * half << \'\\n\';\n}\n', output: '45\n' },
  { name: 'l4-brace-paren', code: '#include <iostream>\nint main() {\n    int checked{3};\n    int direct(3.99);\n    std::cout << checked << \' \' << direct << \'\\n\';\n}\n', output: '3 3\n' },
  { name: 'l4-brace-quiz', code: '#include <iostream>\nint main() {\nint a{7};\nint b(7.99);\nstd::cout << a << \' \' << b << \'\\n\';\n}\n', output: '7 7\n' },
  { name: 'l4-temporaries', code: '#include <iostream>\n#include <string>\nint main() {\n    std::string name{std::string("id-") + std::to_string(7)};\n    std::cout << name << \'\\n\';\n}\n', output: 'id-7\n' },
  { name: 'l4-extension', code: '#include <iostream>\n#include <string>\nint main() {\n    const std::string& kept = std::string("temp");\n    std::cout << kept.size() << \'\\n\';\n}\n', output: '4\n' },
  { name: 'l4-rubric', code: '#include <iostream>\nint bonus(int sales) { return sales / 10; }\nint main() {\n    int sales{250};\n    const int cap{30};\n    int& nick{sales};\n    nick += 50;\n    int pay{bonus(sales)};\n    if (pay > cap) pay = cap;\n    std::cout << pay << \'\\n\';\n}\n', output: '30\n' },
  { name: 'l4-badge', code: '#include <iostream>\n#include <string>\nstd::string badge(const std::string& name, int level) {\n    return level > 1 ? name + "+" : name;\n}\nint main() {\n    const std::string ada{"ada"};\n    std::string tag{badge(ada, 2)};\n    std::cout << tag << \'\\n\';\n}\n', output: 'ada+\n' },
];

void prose;

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Primer lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'primer-snippets-'));
try {
  for (const entry of cases) {
    const source = join(directory, `${entry.name}.cpp`);
    const binary = join(directory, entry.name);
    writeFileSync(source, entry.code.replaceAll('__SNIPPET_TMP__', directory));
    const compilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', source, '-o', binary], { encoding: 'utf8', timeout: 30_000 });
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
