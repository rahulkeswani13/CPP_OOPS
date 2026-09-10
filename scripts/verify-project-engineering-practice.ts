// Verify the standalone project-engineering practice set: every exercise
// builds one translation unit at a time and links afterwards, so
// compile-stage and link-stage outcomes are asserted separately. Link and
// run assertions check the stage and the pass marker (never exact compiler
// or linker wording, which differs between toolchains). Vacuous-pass wrong
// fixes are verified by a passing run plus a content check proving the
// suite cannot catch what it never states: the green run is the trap.
// Run from any directory with: npx tsx scripts/verify-project-engineering-practice.ts
// Set CXX to a compiler executable when the default detector is not suitable.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const compileTimeoutMs = 15_000
const linkTimeoutMs = 15_000
const runTimeoutMs = 2_000
const cmakeTimeoutMs = 120_000
const outputLimit = 4_000

type CommandResult = {
  status: number | null
  signal: NodeJS.Signals | null
  stdout: string
  stderr: string
  error: Error | undefined
  timedOut: boolean
}

type Compiler = {
  command: string
  version: string
}

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const practiceRoot = join(repositoryRoot, 'practice', 'project-engineering')

const cmakeDir = join(practiceRoot, 'cmake-build')
const failureDir = join(practiceRoot, 'failure-tests')
const traceDir = join(practiceRoot, 'debug-trace')
const sweepDir = join(practiceRoot, 'sanitizer-sweep')
const changeDir = join(practiceRoot, 'change-request')

function asText(value: string | Buffer | null | undefined): string {
  if (typeof value === 'string') {
    return value
  }
  if (value === null || value === undefined) {
    return ''
  }
  return value.toString('utf8')
}

function wasTimedOut(error: Error | undefined): boolean {
  return error !== undefined && 'code' in error && error.code === 'ETIMEDOUT'
}

function runCommand(
  command: string,
  args: readonly string[],
  cwd: string,
  timeoutMs: number,
): CommandResult {
  const result = spawnSync(command, [...args], {
    cwd,
    encoding: 'utf8',
    maxBuffer: 1024 * 1024,
    timeout: timeoutMs,
  })

  return {
    status: result.status,
    signal: result.signal,
    stdout: asText(result.stdout),
    stderr: asText(result.stderr),
    error: result.error,
    timedOut: wasTimedOut(result.error),
  }
}

function firstOutputLine(result: CommandResult): string {
  const output = `${result.stdout}\n${result.stderr}`
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0)
  return output ?? 'version unavailable'
}

function detectCompiler(): Compiler {
  const requested = process.env.CXX?.trim()
  const candidates = requested ? [requested] : ['c++', 'clang++', 'g++']
  const failures: string[] = []

  for (const candidate of candidates) {
    const versionResult = runCommand(candidate, ['--version'], repositoryRoot, 5_000)
    if (versionResult.status === 0 && versionResult.error === undefined) {
      return { command: candidate, version: firstOutputLine(versionResult) }
    }

    const reason = versionResult.error?.message ??
      (versionResult.timedOut ? 'timed out' : `exit ${versionResult.status ?? 'unknown'}`)
    failures.push(`${candidate}: ${reason}`)
  }

  const overrideNote = requested
    ? ` CXX=${requested} was supplied.`
    : ''
  throw new Error(
    `could not find a working C++ compiler.${overrideNote}\n${failures.join('\n')}`,
  )
}

function shorten(output: string): string {
  const trimmed = output.trim()
  if (trimmed.length <= outputLimit) {
    return trimmed
  }
  return `${trimmed.slice(0, outputLimit)}\n... output truncated ...`
}

function diagnostic(result: CommandResult): string {
  const parts = [shorten(result.stdout), shorten(result.stderr)].filter(
    (part) => part.length > 0,
  )
  if (result.error !== undefined) {
    parts.push(result.error.message)
  }
  if (result.timedOut) {
    parts.push('command timed out')
  }
  if (result.signal !== null) {
    parts.push(`signal ${result.signal}`)
  }
  return parts.join('\n') || `exit ${result.status ?? 'unknown'}`
}

function compileArgs(source: string, object: string, extraFlags: readonly string[] = []): string[] {
  return [
    '-std=c++20',
    '-Wall',
    '-Wextra',
    '-Wpedantic',
    ...extraFlags,
    '-c',
    source,
    '-o',
    object,
  ]
}

function compileOk(
  compiler: Compiler,
  source: string,
  object: string,
  label: string,
  extraFlags: readonly string[] = [],
): boolean {
  const result = runCommand(compiler.command, compileArgs(source, object, extraFlags), repositoryRoot, compileTimeoutMs)
  if (result.status === 0 && result.error === undefined) {
    console.log(`PASS ${label}: compiles`)
    return true
  }
  console.error(`FAIL ${label}: compilation failed`)
  console.error(diagnostic(result))
  return false
}

function expectCompileFail(
  compiler: Compiler,
  source: string,
  object: string,
  label: string,
): boolean {
  if (!existsSync(source)) {
    console.error(`FAIL ${label}: missing ${source}`)
    return false
  }
  const result = runCommand(compiler.command, compileArgs(source, object), repositoryRoot, compileTimeoutMs)
  if ((result.status !== 0 || result.error !== undefined) && result.timedOut === false) {
    console.log(`PASS ${label}: refused at the compile stage as intended`)
    return true
  }
  console.error(`FAIL ${label}: expected a compile-stage refusal`)
  console.error(diagnostic(result))
  return false
}

function linkOk(
  compiler: Compiler,
  objects: readonly string[],
  binary: string,
  label: string,
  extraFlags: readonly string[] = [],
): boolean {
  const result = runCommand(compiler.command, [...extraFlags, ...objects, '-o', binary], repositoryRoot, linkTimeoutMs)
  if (result.status === 0 && result.error === undefined) {
    console.log(`PASS ${label}: links`)
    return true
  }
  console.error(`FAIL ${label}: linking failed`)
  console.error(diagnostic(result))
  return false
}

function expectPassMarker(binary: string, exerciseId: string, label: string): boolean {
  const result = runCommand(binary, [], repositoryRoot, runTimeoutMs)
  const expectedMarker = `PASS: ${exerciseId}`
  if (result.status === 0 && result.error === undefined && result.stdout.includes(expectedMarker)) {
    console.log(`PASS ${label}: runs ${expectedMarker}`)
    return true
  }
  console.error(`FAIL ${label}: expected ${expectedMarker}`)
  console.error(diagnostic(result))
  return false
}

function expectRunOutput(binary: string, snippet: string, label: string): boolean {
  const result = runCommand(binary, [], repositoryRoot, runTimeoutMs)
  if (result.status === 0 && result.error === undefined && result.stdout.includes(snippet)) {
    console.log(`PASS ${label}: prints ${JSON.stringify(snippet)}`)
    return true
  }
  console.error(`FAIL ${label}: expected output ${JSON.stringify(snippet)}`)
  console.error(diagnostic(result))
  return false
}

function expectRunFail(binary: string, exerciseId: string, snippet: string, label: string): boolean {
  const result = runCommand(binary, [], repositoryRoot, runTimeoutMs)
  const unexpectedMarker = `PASS: ${exerciseId}`
  if ((result.status !== 0 || result.error !== undefined) && !result.stdout.includes(unexpectedMarker) && `${result.stdout}\n${result.stderr}`.includes(snippet)) {
    console.log(`PASS ${label}: fails loudly as intended (${JSON.stringify(snippet)})`)
    return true
  }
  console.error(`FAIL ${label}: expected a loud failing run with ${JSON.stringify(snippet)}`)
  console.error(diagnostic(result))
  return false
}

function expectFileContains(path: string, needle: string, label: string): boolean {
  let text: string
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    console.error(`FAIL ${label}: cannot read ${path}`)
    return false
  }
  if (text.includes(needle)) {
    console.log(`PASS ${label}: states ${JSON.stringify(needle)}`)
    return true
  }
  console.error(`FAIL ${label}: ${path} is missing ${JSON.stringify(needle)}`)
  return false
}

function expectFileOmits(path: string, needle: string, label: string): boolean {
  let text: string
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    console.error(`FAIL ${label}: cannot read ${path}`)
    return false
  }
  if (!text.includes(needle)) {
    console.log(`PASS ${label}: omits ${JSON.stringify(needle)} as intended`)
    return true
  }
  console.error(`FAIL ${label}: ${path} must not state ${JSON.stringify(needle)}`)
  return false
}

function missing(path: string, label: string): boolean {
  if (!existsSync(path)) {
    console.error(`FAIL ${label}: missing ${path}`)
    return true
  }
  return false
}

function verifyCmakeBuild(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  if (missing(join(cmakeDir, 'catalog.cpp'), 'cmake-build/solution')) return false
  if (missing(join(cmakeDir, 'solution.cpp'), 'cmake-build/solution')) return false
  if (missing(join(cmakeDir, 'CMakeLists.txt'), 'cmake-build/solution')) return false

  // Reference split: two units compile, one program links and passes.
  const catalogObj = join(temporaryDirectory, 'cmake-catalog.o')
  const solutionObj = join(temporaryDirectory, 'cmake-solution.o')
  const solutionBin = join(temporaryDirectory, 'cmake-solution')
  ok = compileOk(compiler, join(cmakeDir, 'catalog.cpp'), catalogObj, 'cmake-build/solution:catalog') && ok
  ok = compileOk(compiler, join(cmakeDir, 'solution.cpp'), solutionObj, 'cmake-build/solution:main') && ok
  if (ok) {
    ok = linkOk(compiler, [catalogObj, solutionObj], solutionBin, 'cmake-build/solution:link') && ok
    ok = expectPassMarker(solutionBin, 'cmake-build', 'cmake-build/solution:run') && ok
  }

  // The monolith starter compiles and links alone and already passes: the
  // exercise tests files-and-build, not new logic.
  const starterBin = join(temporaryDirectory, 'cmake-starter')
  if (missing(join(cmakeDir, 'starter.cpp'), 'cmake-build/starter')) return false
  {
    // Single-file build: compile straight to the binary, then run it.
    const direct = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(cmakeDir, 'starter.cpp'), '-o', starterBin], repositoryRoot, linkTimeoutMs)
    if (direct.status === 0 && direct.error === undefined) {
      console.log('PASS cmake-build/starter:link: links')
      ok = expectPassMarker(starterBin, 'cmake-build', 'cmake-build/starter:run') && ok
    } else {
      console.error('FAIL cmake-build/starter:link: linking failed')
      console.error(diagnostic(direct))
      ok = false
    }
  }

  // Wrong fix: calls parcels::fee with no declaration above the use. The
  // unit is refused at the compile stage.
  if (missing(join(cmakeDir, 'wrong-missing.cpp'), 'cmake-build/wrong-missing')) return false
  ok = expectCompileFail(compiler, join(cmakeDir, 'wrong-missing.cpp'), join(temporaryDirectory, 'cmake-wrong.o'), 'cmake-build/wrong-missing') && ok

  // End to end: the shipped CMakeLists configures from a clean directory,
  // builds warning-clean, and the built program passes.
  const cmakeBuildDir = join(temporaryDirectory, 'cmake-build-tree')
  const configure = runCommand('cmake', ['-S', cmakeDir, '-B', cmakeBuildDir], repositoryRoot, cmakeTimeoutMs)
  if (configure.status === 0 && configure.error === undefined) {
    console.log('PASS cmake-build/cmake: configures from a clean directory')
    const build = runCommand('cmake', ['--build', cmakeBuildDir], repositoryRoot, cmakeTimeoutMs)
    if (build.status === 0 && build.error === undefined) {
      console.log('PASS cmake-build/cmake: builds warning-clean')
      ok = expectPassMarker(join(cmakeBuildDir, 'report-app'), 'cmake-build', 'cmake-build/cmake:run') && ok
    } else {
      console.error('FAIL cmake-build/cmake: build failed')
      console.error(diagnostic(build))
      ok = false
    }
  } else {
    console.error('FAIL cmake-build/cmake: configure failed')
    console.error(diagnostic(configure))
    ok = false
  }
  return ok
}

function verifyFailureTests(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  // Reference suite: boundary, failure, and doubling checks, all loud.
  const solutionBin = join(temporaryDirectory, 'failure-solution')
  if (missing(join(failureDir, 'solution.cpp'), 'failure-tests/solution')) return false
  const solutionBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(failureDir, 'solution.cpp'), '-o', solutionBin], repositoryRoot, linkTimeoutMs)
  if (solutionBuild.status === 0 && solutionBuild.error === undefined) {
    console.log('PASS failure-tests/solution: builds')
    ok = expectPassMarker(solutionBin, 'failure-tests', 'failure-tests/solution:run') && ok
  } else {
    console.error('FAIL failure-tests/solution: build failed')
    console.error(diagnostic(solutionBuild))
    ok = false
  }

  // Weak starter: passes, and that is the documented defect (coverage, not
  // logic, is the task).
  const starterBin = join(temporaryDirectory, 'failure-starter')
  if (missing(join(failureDir, 'starter.cpp'), 'failure-tests/starter')) return false
  const starterBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(failureDir, 'starter.cpp'), '-o', starterBin], repositoryRoot, linkTimeoutMs)
  if (starterBuild.status === 0 && starterBuild.error === undefined) {
    console.log('PASS failure-tests/starter: builds')
    ok = expectPassMarker(starterBin, 'failure-tests', 'failure-tests/starter:run') && ok
  } else {
    console.error('FAIL failure-tests/starter: build failed')
    console.error(diagnostic(starterBuild))
    ok = false
  }

  // Wrong expectation: the loud check fires on weight 6 and stops nonzero.
  const wrongBin = join(temporaryDirectory, 'failure-wrong')
  if (missing(join(failureDir, 'wrong-expectation.cpp'), 'failure-tests/wrong-expectation')) return false
  const wrongBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(failureDir, 'wrong-expectation.cpp'), '-o', wrongBin], repositoryRoot, linkTimeoutMs)
  if (wrongBuild.status === 0 && wrongBuild.error === undefined) {
    console.log('PASS failure-tests/wrong-expectation: builds')
    ok = expectRunFail(wrongBin, 'failure-tests', 'weight 6 must cost 4', 'failure-tests/wrong-expectation:run') && ok
  } else {
    console.error('FAIL failure-tests/wrong-expectation: build failed')
    console.error(diagnostic(wrongBuild))
    ok = false
  }

  // Wrong mirror: the expectation recomputes the code under test, so it
  // prints PASS on any price — the vacuous pass is the trap, asserted by a
  // passing run plus the mirrored shape in the file.
  const mirrorBin = join(temporaryDirectory, 'failure-mirror')
  if (missing(join(failureDir, 'wrong-mirror.cpp'), 'failure-tests/wrong-mirror')) return false
  const mirrorBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(failureDir, 'wrong-mirror.cpp'), '-o', mirrorBin], repositoryRoot, linkTimeoutMs)
  if (mirrorBuild.status === 0 && mirrorBuild.error === undefined) {
    console.log('PASS failure-tests/wrong-mirror: builds')
    ok = expectPassMarker(mirrorBin, 'failure-tests', 'failure-tests/wrong-mirror:run') && ok
    ok = expectFileContains(join(failureDir, 'wrong-mirror.cpp'), 'parcels::fee(0) + parcels::fee(5) + parcels::fee(6)', 'failure-tests/wrong-mirror:shape') && ok
    ok = expectFileOmits(join(failureDir, 'wrong-mirror.cpp'), '== 13', 'failure-tests/wrong-mirror:no-independent-expectation') && ok
  } else {
    console.error('FAIL failure-tests/wrong-mirror: build failed')
    console.error(diagnostic(mirrorBuild))
    ok = false
  }
  return ok
}

function verifyDebugTrace(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  // Starter: reproduces total 8 and fails its check with a nonzero exit.
  const starterBin = join(temporaryDirectory, 'trace-starter')
  if (missing(join(traceDir, 'starter.cpp'), 'debug-trace/starter')) return false
  const starterBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', '-g', join(traceDir, 'starter.cpp'), '-o', starterBin], repositoryRoot, linkTimeoutMs)
  if (starterBuild.status === 0 && starterBuild.error === undefined) {
    console.log('PASS debug-trace/starter: builds')
    ok = expectRunFail(starterBin, 'debug-trace', 'total: 8', 'debug-trace/starter:run') && ok
  } else {
    console.error('FAIL debug-trace/starter: build failed')
    console.error(diagnostic(starterBuild))
    ok = false
  }

  // Solution: the single convicted row repaired; total 13 plus the marker.
  const solutionBin = join(temporaryDirectory, 'trace-solution')
  if (missing(join(traceDir, 'solution.cpp'), 'debug-trace/solution')) return false
  const solutionBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(traceDir, 'solution.cpp'), '-o', solutionBin], repositoryRoot, linkTimeoutMs)
  if (solutionBuild.status === 0 && solutionBuild.error === undefined) {
    console.log('PASS debug-trace/solution: builds')
    ok = expectRunOutput(solutionBin, 'total: 13', 'debug-trace/solution:total') && ok
    ok = expectPassMarker(solutionBin, 'debug-trace', 'debug-trace/solution:run') && ok
  } else {
    console.error('FAIL debug-trace/solution: build failed')
    console.error(diagnostic(solutionBuild))
    ok = false
  }

  // Wrong guess: edits the already-right first row, lands on 12, still fails.
  const wrongBin = join(temporaryDirectory, 'trace-wrong')
  if (missing(join(traceDir, 'wrong-guess.cpp'), 'debug-trace/wrong-guess')) return false
  const wrongBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(traceDir, 'wrong-guess.cpp'), '-o', wrongBin], repositoryRoot, linkTimeoutMs)
  if (wrongBuild.status === 0 && wrongBuild.error === undefined) {
    console.log('PASS debug-trace/wrong-guess: builds')
    ok = expectRunFail(wrongBin, 'debug-trace', 'total: 12', 'debug-trace/wrong-guess:run') && ok
  } else {
    console.error('FAIL debug-trace/wrong-guess: build failed')
    console.error(diagnostic(wrongBuild))
    ok = false
  }
  return ok
}

function verifySanitizerSweep(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  const sanitizerFlags = ['-fsanitize=address,undefined']
  // Solution: green in the ordinary build and in the sanitizer build, with
  // purpose and limits stated beside the runs.
  if (missing(join(sweepDir, 'solution.cpp'), 'sanitizer-sweep/solution')) return false
  const solutionBin = join(temporaryDirectory, 'sweep-solution')
  const solutionBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(sweepDir, 'solution.cpp'), '-o', solutionBin], repositoryRoot, linkTimeoutMs)
  if (solutionBuild.status === 0 && solutionBuild.error === undefined) {
    console.log('PASS sanitizer-sweep/solution: builds')
    ok = expectPassMarker(solutionBin, 'sanitizer-sweep', 'sanitizer-sweep/solution:run') && ok
  } else {
    console.error('FAIL sanitizer-sweep/solution: build failed')
    console.error(diagnostic(solutionBuild))
    ok = false
  }
  const solutionAsanBin = join(temporaryDirectory, 'sweep-solution-asan')
  const solutionAsanBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', ...sanitizerFlags, join(sweepDir, 'solution.cpp'), '-o', solutionAsanBin], repositoryRoot, linkTimeoutMs)
  if (solutionAsanBuild.status === 0 && solutionAsanBuild.error === undefined) {
    console.log('PASS sanitizer-sweep/solution: sanitizer build links')
    ok = expectPassMarker(solutionAsanBin, 'sanitizer-sweep', 'sanitizer-sweep/solution:sanitized-run') && ok
  } else {
    console.error('FAIL sanitizer-sweep/solution: sanitizer build failed')
    console.error(diagnostic(solutionAsanBuild))
    ok = false
  }
  ok = expectFileContains(join(sweepDir, 'solution.cpp'), 'PURPOSE', 'sanitizer-sweep/solution:purpose') && ok
  ok = expectFileContains(join(sweepDir, 'solution.cpp'), 'LIMITS', 'sanitizer-sweep/solution:limits') && ok
  ok = expectFileContains(join(sweepDir, 'solution.cpp'), 'never proof', 'sanitizer-sweep/solution:evidence-wording') && ok

  // Starter: the defined program with fixed checks; passes, statement pending.
  if (missing(join(sweepDir, 'starter.cpp'), 'sanitizer-sweep/starter')) return false
  const starterBin = join(temporaryDirectory, 'sweep-starter')
  const starterBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(sweepDir, 'starter.cpp'), '-o', starterBin], repositoryRoot, linkTimeoutMs)
  if (starterBuild.status === 0 && starterBuild.error === undefined) {
    console.log('PASS sanitizer-sweep/starter: builds')
    ok = expectPassMarker(starterBin, 'sanitizer-sweep', 'sanitizer-sweep/starter:run') && ok
  } else {
    console.error('FAIL sanitizer-sweep/starter: build failed')
    console.error(diagnostic(starterBuild))
    ok = false
  }

  // Wrong proof: weak checks print PASS in both builds while checking no
  // boundary band — green, and evidencing nothing about the bands.
  if (missing(join(sweepDir, 'wrong-proof.cpp'), 'sanitizer-sweep/wrong-proof')) return false
  const wrongBin = join(temporaryDirectory, 'sweep-wrong')
  const wrongBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(sweepDir, 'wrong-proof.cpp'), '-o', wrongBin], repositoryRoot, linkTimeoutMs)
  if (wrongBuild.status === 0 && wrongBuild.error === undefined) {
    console.log('PASS sanitizer-sweep/wrong-proof: builds')
    ok = expectPassMarker(wrongBin, 'sanitizer-sweep', 'sanitizer-sweep/wrong-proof:run') && ok
  } else {
    console.error('FAIL sanitizer-sweep/wrong-proof: build failed')
    console.error(diagnostic(wrongBuild))
    ok = false
  }
  const wrongAsanBin = join(temporaryDirectory, 'sweep-wrong-asan')
  const wrongAsanBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', ...sanitizerFlags, join(sweepDir, 'wrong-proof.cpp'), '-o', wrongAsanBin], repositoryRoot, linkTimeoutMs)
  if (wrongAsanBuild.status === 0 && wrongAsanBuild.error === undefined) {
    console.log('PASS sanitizer-sweep/wrong-proof: sanitizer build links')
    ok = expectPassMarker(wrongAsanBin, 'sanitizer-sweep', 'sanitizer-sweep/wrong-proof:sanitized-run') && ok
  } else {
    console.error('FAIL sanitizer-sweep/wrong-proof: sanitizer build failed')
    console.error(diagnostic(wrongAsanBuild))
    ok = false
  }
  ok = expectFileOmits(join(sweepDir, 'wrong-proof.cpp'), 'fee(6) == 9', 'sanitizer-sweep/wrong-proof:checks-no-band') && ok
  return ok
}

function verifyChangeRequest(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  if (missing(join(changeDir, 'catalog.cpp'), 'change-request/solution')) return false
  if (missing(join(changeDir, 'solution.cpp'), 'change-request/solution')) return false
  if (missing(join(changeDir, 'CMakeLists.txt'), 'change-request/solution')) return false

  // Solution: two units compile, one program links; both columns print with
  // both totals, old checks green beside the new ones.
  const catalogObj = join(temporaryDirectory, 'change-catalog.o')
  const solutionObj = join(temporaryDirectory, 'change-solution.o')
  const solutionBin = join(temporaryDirectory, 'change-solution')
  ok = compileOk(compiler, join(changeDir, 'catalog.cpp'), catalogObj, 'change-request/solution:catalog') && ok
  ok = compileOk(compiler, join(changeDir, 'solution.cpp'), solutionObj, 'change-request/solution:main') && ok
  if (ok) {
    ok = linkOk(compiler, [catalogObj, solutionObj], solutionBin, 'change-request/solution:link') && ok
    ok = expectRunOutput(solutionBin, 'total: 13', 'change-request/solution:old-total') && ok
    ok = expectRunOutput(solutionBin, 'express total: 26', 'change-request/solution:new-total') && ok
    ok = expectPassMarker(solutionBin, 'change-request', 'change-request/solution:run') && ok
  }
  ok = expectFileContains(join(changeDir, 'solution.cpp'), 'total == 13', 'change-request/solution:old-check-kept') && ok
  ok = expectFileContains(join(changeDir, 'solution.cpp'), 'express_total == 26', 'change-request/solution:new-check') && ok

  // Starter: old behavior only, still green; the express column is the task.
  const starterObj = join(temporaryDirectory, 'change-starter.o')
  const starterBin = join(temporaryDirectory, 'change-starter')
  if (missing(join(changeDir, 'starter.cpp'), 'change-request/starter')) return false
  let starterOk = compileOk(compiler, join(changeDir, 'starter.cpp'), starterObj, 'change-request/starter:main')
  if (starterOk) {
    starterOk = linkOk(compiler, [catalogObj, starterObj], starterBin, 'change-request/starter:link') && starterOk
    if (starterOk) {
      ok = expectRunOutput(starterBin, 'total: 13', 'change-request/starter:old-total') && ok
      ok = expectPassMarker(starterBin, 'change-request', 'change-request/starter:run') && ok
    } else {
      ok = false
    }
  } else {
    ok = false
  }

  // Wrong regression: the rewrite moved fee(5) to 8, so the kept total
  // check fires and the run stops nonzero.
  const wrongBin = join(temporaryDirectory, 'change-wrong')
  if (missing(join(changeDir, 'wrong-regression.cpp'), 'change-request/wrong-regression')) return false
  const wrongBuild = runCommand(compiler.command, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', join(changeDir, 'wrong-regression.cpp'), '-o', wrongBin], repositoryRoot, linkTimeoutMs)
  if (wrongBuild.status === 0 && wrongBuild.error === undefined) {
    console.log('PASS change-request/wrong-regression: builds')
    ok = expectRunFail(wrongBin, 'change-request', 'total: 17', 'change-request/wrong-regression:run') && ok
  } else {
    console.error('FAIL change-request/wrong-regression: build failed')
    console.error(diagnostic(wrongBuild))
    ok = false
  }
  return ok
}

function main(): void {
  let temporaryDirectory: string | undefined

  try {
    const compiler = detectCompiler()
    console.log(`compiler: ${compiler.command}`)
    console.log(`version: ${compiler.version}`)
    console.log('standard: C++20; run timeout: 2000ms')

    temporaryDirectory = mkdtempSync(join(tmpdir(), 'cpp-oops-project-engineering-'))
    let ok = true
    ok = verifyCmakeBuild(compiler, temporaryDirectory) && ok
    ok = verifyFailureTests(compiler, temporaryDirectory) && ok
    ok = verifyDebugTrace(compiler, temporaryDirectory) && ok
    ok = verifySanitizerSweep(compiler, temporaryDirectory) && ok
    ok = verifyChangeRequest(compiler, temporaryDirectory) && ok

    if (ok) {
      console.log('Project-engineering practice verification passed: 5/5 exercises')
      return
    }
    console.error('Project-engineering practice verification failed')
    process.exitCode = 1
  } catch (error: unknown) {
    console.error(
      `Project-engineering practice verification could not run: ${
        error instanceof Error ? error.message : String(error)
      }`,
    )
    process.exitCode = 1
  } finally {
    if (temporaryDirectory !== undefined) {
      rmSync(temporaryDirectory, { force: true, recursive: true })
    }
  }
}

main()
