import { useState } from 'react';
import CodeBlock from './CodeBlock';
import { createPracticeArchive } from '../practice/archive';
import { raiiExercises, raiiFiles } from '../practice/raii';

const ACTION = 'inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-accent';

export default function RaiiPractice() {
  const [downloadError, setDownloadError] = useState<string | null>(null);

  function download(): void {
    try {
      const archive = createPracticeArchive(raiiFiles);
      const url = URL.createObjectURL(new Blob([new Uint8Array(archive)], { type: 'application/x-tar' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'raii-practice.tar';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setDownloadError(null);
    } catch {
      setDownloadError('The download could not start. The practice files are also in practice/raii in the repository.');
    }
  }

  return (
    <section id="raii-practice" aria-labelledby="raii-practice-heading" className="mt-14 scroll-mt-6 border-t border-line pt-8">
      <h2 id="raii-practice-heading" className="text-2xl font-bold tracking-tight">Write it. Break it. Explain it.</h2>
      <p className="mt-3 max-w-[var(--measure)]">Four C++20 exercises use a fake resource registry. Leaks and duplicate releases become deterministic failed checks, without double-freeing real memory.</p>
      <p className="mt-3 max-w-[var(--measure)] text-mid">You need a local C++20 compiler. Nothing runs in this page. Each folder includes instructions, a starter, a reference solution, and checks. Try the starter before opening the solution.</p>
      <button type="button" onClick={download} className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-accent px-4 py-2 font-semibold text-accent">Download all practice files (.tar)</button>
      {downloadError !== null && <p role="alert" className="mt-2 text-danger">{downloadError}</p>}
      <details className="mt-4 border-b border-line pb-4">
        <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">Set up and run locally</summary>
        <p className="my-3 max-w-[var(--measure)]">If you already have the repository, run commands from its root. Otherwise, extract the download into a new folder and run commands there. Keep the folder structure: the programs include shared headers from the support folder.</p>
        <CodeBlock caption="Terminal · extract the download" code={'mkdir raii-work\ncd raii-work\ntar -xf ../raii-practice.tar'} />
        <p className="my-3 max-w-[var(--measure)]">Confirm your compiler with <code>c++ --version</code>. If it is missing, install your platform’s C++ toolchain. On macOS, the Xcode command-line tools provide Clang. Each exercise README describes expected failures and the precise checks.</p>
        <p className="mt-3 max-w-[var(--measure)]">From the repository, <code>npm run verify:raii</code> verifies reference solutions and expected starter failures. This command does not grade your edited starter; compile and run that file with the command under its exercise.</p>
      </details>
      {raiiExercises.map((exercise) => {
        const source = raiiFiles.find((file) => file.path === `practice/raii/${exercise.directory}/solution.cpp`);
        return (
          <section key={exercise.directory} aria-labelledby={`practice-${exercise.directory}`} className="mt-8 border-b border-line pb-8">
            <h3 id={`practice-${exercise.directory}`} className="text-xl font-semibold">{exercise.title}</h3>
            <p className="mt-1 text-sm text-mid">After {exercise.level}</p>
            <p className="mt-3 max-w-[var(--measure)]">{exercise.objective}</p>
            <div className="mt-4">
              <CodeBlock caption={`Terminal · ${exercise.title}`} code={`c++ -std=c++20 -Wall -Wextra -Wpedantic \\\n  practice/raii/${exercise.directory}/starter.cpp \\\n  -o /tmp/raii-${exercise.directory}\n/tmp/raii-${exercise.directory}`} />
            </div>
            <p className="mt-3 max-w-[var(--measure)] text-sm text-mid">Read <code className="break-all">practice/raii/{exercise.directory}/README.md</code> for the task and expected output. To compare the reference, replace <code>starter.cpp</code> with <code>solution.cpp</code> in the command.</p>
            <details className="mt-3">
              <summary className="min-h-[44px] cursor-pointer py-3">Hint for {exercise.title.toLowerCase()}</summary>
              <p className="max-w-[var(--measure)] text-mid">{exercise.hint}</p>
            </details>
            <details>
              <summary className="min-h-[44px] cursor-pointer py-3">Solution and self-check: {exercise.title.toLowerCase()}</summary>
              <p className="mb-4 max-w-[var(--measure)]">{exercise.rubric}</p>
              {source !== undefined && <CodeBlock code={source.content} caption={`${exercise.directory}/solution.cpp · needs the downloaded support headers`} />}
            </details>
          </section>
        );
      })}
      <section aria-labelledby="raii-discussion" className="mt-8">
        <h3 id="raii-discussion" className="text-xl font-semibold">Interview discussion: cleanup versus rollback</h3>
        <p className="mt-3 max-w-[var(--measure)]">A record list and lookup index must agree. Updating the index can throw after the list was changed. Both updates happen under a lock guard. Explain the failure, propose a strategy, and state its costs before reading the worked answer.</p>
        <details className="mt-3">
          <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">Compare your reasoning</summary>
          <ol className="ml-5 list-decimal space-y-3 pb-3">
            <li>The guard releases the mutex. It does not undo the list update. If every record must have an index entry, the naive failure breaks the invariant.</li>
            <li>One option is to build a complete candidate list and index while keeping the original state unchanged. If preparation fails, discard the candidate.</li>
            <li>Commit only when both candidates are ready, using operations verified not to throw. Hold the lock through the required read, preparation, and commit, or use a separately justified concurrency protocol.</li>
            <li>State the tradeoff: copying may require substantial time and memory, and holding the lock can block other threads. Carefully designed nonthrowing rollback may be cheaper.</li>
            <li>Specify the boundary: external writes, callbacks, aliasing, and observers can invalidate this strategy. Do not promise rollback of an external side effect merely because an in-memory swap is safe.</li>
          </ol>
          <p className="max-w-[var(--measure)] text-mid">A strong answer identifies the invariant, throwing operations, ownership, commit boundary, and costs. A different design is acceptable if its assumptions and guarantee hold.</p>
        </details>
      </section>
      <a href="#topic-heading" className={`mt-6 ${ACTION}`}>Back to lesson start ↑</a>
    </section>
  );
}
