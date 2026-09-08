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
  if (quiz === undefined) throw new Error(`Missing quiz: ${id}`);
  if ('code' in quiz && typeof quiz.code === 'string' && quiz.code !== null) return quiz.code;
  // codeorder steps hold the TRUE code order: join them into a snippet.
  if (quiz.format === 'codeorder' && 'steps' in quiz && Array.isArray(quiz.steps)) {
    return (quiz.steps as string[]).join('\n');
  }
  throw new Error(`Missing code: ${id}`);
}
function proseContaining(text: string): string {
  const result = prose.find((code) => code.includes(text));
  if (result === undefined) throw new Error(`Missing lesson excerpt: ${text}`);
  return result;
}

const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals }[] = [
  {
    name: 'reverse-destruction-trace',
    code: proseContaining('Trace outer'),
    output: 'BCA',
  },
  {
    name: 'reverse-destruction-quiz',
    code: `#include <cstdio>\nstruct Trace { char name; ~Trace() { std::putchar(name); } };\nint main() {\n${codeFor('l1-reverse-destruction-order')}\n}`,
    output: 'BCA',
  },
  {
    name: 'unique-ptr-move-quiz',
    code: `#include <cassert>\n#include <memory>\nint main() {\n${codeFor('l2-unique-ptr-make-unique')}\nreturn (*q == 41 && !p) ? 0 : 1;\n}`,
  },
  {
    name: 'file-closer-deleter',
    code: `#include <cassert>\n#include <cstdio>\n#include <memory>\n${proseContaining('struct FileCloser')}\nint main() {\nconst char* path = "__SNIPPET_TMP__/closer.txt";\n{ std::FILE* raw = std::fopen(path, "w"); assert(raw != nullptr); std::fputs("x", raw); FilePtr owned{raw}; }\nstd::FILE* check = std::fopen(path, "r"); assert(check != nullptr); std::fclose(check); return 0;\n}`,
  },
  {
    // Intentional failure demonstration: two live exceptions must terminate.
    name: 'throwing-destructor-terminates',
    code: codeFor('l3-destructors-noexcept-termination'),
    signal: 'SIGABRT',
  },
  {
    name: 'move-construction-quiz',
    code: `#include <cassert>\n#include <cstddef>\n#include <utility>\nstruct Buffer {\nint* data; std::size_t size;\nBuffer() : data(new int[3]{1, 2, 3}), size(3) {}\n~Buffer() { delete[] data; }\n${codeFor('l4-move-construction')}\n};\nint main() {\nBuffer a;\nBuffer b{std::move(a)};\nassert(b.size == 3 && b.data[0] == 1);\nassert(a.data == nullptr && a.size == 0);\n}`,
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
