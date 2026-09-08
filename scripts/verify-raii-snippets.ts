// Verify the exact lesson snippets; schematic examples receive explicit test scaffolding.
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseLesson } from '../src/lessons/parse.ts';

const lesson = parseLesson(readFileSync('lessons/04-raii.md', 'utf8'));
const prose = lesson.levels.flatMap((level) => level.sections.flatMap((section) =>
  [...section.body.matchAll(/```cpp\n([\s\S]*?)```/g)].map((match) => match[1]),
));
function codeFor(id: string): string {
  const quiz = lesson.levels.flatMap((level) => level.quizzes).find((quiz) => quiz.id === id);
  if (quiz === undefined || !('code' in quiz) || quiz.code === null) throw new Error(`Missing code: ${id}`);
  return quiz.code;
}
function proseContaining(text: string): string {
  const result = prose.find((code) => code.includes(text));
  if (result === undefined) throw new Error(`Missing lesson excerpt: ${text}`);
  return result;
}

const cases: { name: string; code: string; output?: string }[] = [
  {
    name: 'standard-lock-guard',
    code: `${proseContaining('void increment')}\nint main() { std::mutex m; int count = 0; increment(m, count); return count == 1 ? 0 : 1; }`,
  },
  { name: 'complete-trace-program', code: proseContaining('int main()'), output: 'BCA' },
  {
    name: 'guard-scope-quiz',
    code: `#include <mutex>\nvoid work(std::mutex& mutex, int& count) {\n${codeFor('guard-scope')}\n}\nint main() { std::mutex m; int n = 0; work(m,n); return n == 1 ? 0 : 1; }`,
  },
  {
    name: 'nested-destruction-quiz', output: 'BCA',
    code: `#include <cstdio>\nstruct Trace { char name; ~Trace() { std::putchar(name); } };\nint main() {\n${codeFor('nested-destruction')}\n}`,
  },
  {
    name: 'partial-construction-model',
    code: `#include <stdexcept>\nint released = 0;\nstruct File { ~File() { ++released; } };\nstruct Index { Index() { throw std::runtime_error("index failed"); } };\n${proseContaining('struct Session')}\nint main() { try { Session s; return 2; } catch (const std::runtime_error&) { return released == 1 ? 0 : 1; } }`,
  },
  {
    // Integer counters model a leaked handle; this does not allocate or leak real resources.
    name: 'failed-constructor-leak-model',
    code: `#include <stdexcept>\nint live = 0;\nint acquire() { ++live; return 1; }\nvoid release(int) { --live; }\nvoid configure() { throw std::runtime_error("configure failed"); }\n${codeFor('raw-member-leak')}\nint main() { try { Bad b; return 2; } catch (const std::runtime_error&) { return live == 1 ? 0 : 1; } }`,
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'raii-snippets-'));
try {
  for (const entry of cases) {
    const source = join(directory, `${entry.name}.cpp`);
    const binary = join(directory, entry.name);
    writeFileSync(source, entry.code);
    const compilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', source, '-o', binary], { encoding: 'utf8', timeout: 30_000 });
    if (compilation.error !== undefined || compilation.status !== 0) throw new Error(`${entry.name}: ${compilation.error?.message ?? compilation.stderr}`);
    const run = spawnSync(binary, [], { encoding: 'utf8', timeout: 5_000 });
    if (run.error !== undefined || run.status !== 0 || (entry.output !== undefined && run.stdout !== entry.output)) {
      throw new Error(`${entry.name}: unexpected result ${run.status}, stdout=${run.stdout}, stderr=${run.stderr}, error=${run.error?.message ?? ''}`);
    }
    console.log(`ok ${entry.name}`);
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
