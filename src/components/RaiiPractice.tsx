import { useState } from 'react';
import type { ReactElement } from 'react';
import CodeBlock from './CodeBlock';
import PracticeLab, { PracticeTaskBrief } from './PracticeLab';
import { createPracticeArchive } from '../practice/archive';
import { labRecipeFor } from '../practice/lab-recipes';
import { raiiExercises, raiiFiles } from '../practice/raii';

export function PracticeDownloadButton(): ReactElement {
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
    <div>
      <button type="button" onClick={download} className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-accent px-4 py-2 font-semibold text-accent">Download all practice files (.tar)</button>
      {downloadError !== null && <p role="alert" className="mt-2 text-danger">{downloadError}</p>}
    </div>
  );
}

/** One practice exercise card: objective, command, hint, and a separately
 *  revealed reference solution. Shared by the all-exercises section and the
 *  one-unit-at-a-time practice page. */
export function PracticeExerciseCard({ directory }: { directory: string }): ReactElement | null {
  const exercise = raiiExercises.find((e) => e.directory === directory);
  if (exercise === undefined) return null;
  const source = raiiFiles.find((file) => file.path === `practice/raii/${exercise.directory}/solution.cpp`);
  const recipe = labRecipeFor('raii', exercise.directory);
  return (
    <section aria-labelledby={`practice-${exercise.directory}`} className="mt-8 border-b border-line pb-8">
      <h3 id={`practice-${exercise.directory}`} className="text-xl font-semibold">{exercise.title}</h3>
      <p className="mt-1 text-sm text-mid">After {exercise.level}</p>
      <p className="mt-3 max-w-[var(--measure)]">{exercise.objective}</p>
      <PracticeTaskBrief topic="raii" exerciseDirectory={exercise.directory} files={raiiFiles} />
      {recipe === null ? (
        <p className="mt-4 max-w-[var(--measure)] text-sm text-mid">This exercise runs locally with the commands below.</p>
      ) : (
        <PracticeLab topic="raii" exerciseDirectory={exercise.directory} title={exercise.title} files={raiiFiles} />
      )}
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
}

/** Local toolchain setup guide, shared by the practice page. The practice
 *  lab runs code on this machine through the dev server; every command below
 *  also works on the learner's machine for offline practice. */
export function PracticeSetupDetails(): ReactElement {
  return (
    <details className="mt-4 border-b border-line pb-4">
      <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">Set up and run locally</summary>
      <p className="my-3 max-w-[var(--measure)]">If you already have the repository, run commands from its root. Otherwise, extract the download into a new folder and run commands there. Keep the folder structure: the programs include shared headers from the support folder.</p>
      <CodeBlock caption="Terminal · extract the download" code={'mkdir raii-work\ncd raii-work\ntar -xf ../raii-practice.tar'} />
      <p className="my-3 max-w-[var(--measure)]">Confirm your compiler with <code>c++ --version</code>. If it is missing, install your platform’s C++ toolchain: the Xcode command-line tools on macOS, <code>build-essential</code> (or your distro’s equivalent) on Linux, or g++ inside WSL on Windows. Each exercise README describes expected failures and the precise checks.</p>
      <p className="mt-3 max-w-[var(--measure)]">From the repository, <code>npm run verify:raii</code> verifies reference solutions, expected starter failures, and rejected wrong fixes. This command does not grade your edited starter; compile and run that file with the command under its exercise.</p>
    </details>
  );
}
