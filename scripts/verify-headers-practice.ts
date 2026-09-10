// Verify the standalone headers practice set: every exercise builds one
// translation unit at a time and links afterwards, so compile-stage and
// link-stage outcomes are asserted separately. Link assertions check the
// stage (clean compile plus failing link, nonzero exit), never exact linker
// wording, which differs between linkers.
// Run from any directory with: npx tsx scripts/verify-headers-practice.ts
// Set CXX to a compiler executable when the default detector is not suitable.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const compileTimeoutMs = 15_000
const linkTimeoutMs = 15_000
const runTimeoutMs = 2_000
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
const practiceRoot = join(repositoryRoot, 'practice', 'headers')

const splitDir = join(practiceRoot, 'split-project')
const linkDir = join(practiceRoot, 'link-error')
const guardDir = join(practiceRoot, 'guard-namespace')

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

function compileArgs(source: string, object: string): string[] {
  return [
    '-std=c++20',
    '-Wall',
    '-Wextra',
    '-Wpedantic',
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
): boolean {
  const result = runCommand(compiler.command, compileArgs(source, object), repositoryRoot, compileTimeoutMs)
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
): boolean {
  const result = runCommand(compiler.command, [...objects, '-o', binary], repositoryRoot, linkTimeoutMs)
  if (result.status === 0 && result.error === undefined) {
    console.log(`PASS ${label}: links`)
    return true
  }
  console.error(`FAIL ${label}: linking failed`)
  console.error(diagnostic(result))
  return false
}

function expectLinkFail(
  compiler: Compiler,
  objects: readonly string[],
  binary: string,
  label: string,
): boolean {
  const result = runCommand(compiler.command, [...objects, '-o', binary], repositoryRoot, linkTimeoutMs)
  if ((result.status !== 0 || result.error !== undefined) && result.timedOut === false) {
    console.log(`PASS ${label}: link failed as intended (exit ${result.status ?? 'unknown'})`)
    return true
  }
  console.error(`FAIL ${label}: expected a link-stage failure`)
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

function missing(path: string, label: string): boolean {
  if (!existsSync(path)) {
    console.error(`FAIL ${label}: missing ${path}`)
    return true
  }
  return false
}

function verifySplitProject(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  const calcObj = join(temporaryDirectory, 'split-calc.o')
  const solutionObj = join(temporaryDirectory, 'split-solution.o')
  const solutionBin = join(temporaryDirectory, 'split-solution')
  if (missing(join(splitDir, 'calc.cpp'), 'split-project/solution')) return false
  if (missing(join(splitDir, 'solution.cpp'), 'split-project/solution')) return false
  ok = compileOk(compiler, join(splitDir, 'calc.cpp'), calcObj, 'split-project/solution:calc') && ok
  ok = compileOk(compiler, join(splitDir, 'solution.cpp'), solutionObj, 'split-project/solution:main') && ok
  if (ok) {
    ok = linkOk(compiler, [calcObj, solutionObj], solutionBin, 'split-project/solution:link') && ok
    ok = expectPassMarker(solutionBin, 'split-project', 'split-project/solution:run') && ok
  }

  // The monolith starter compiles and links alone and already passes: the
  // exercise tests files-and-build, not new logic.
  const starterBin = join(temporaryDirectory, 'split-starter')
  if (missing(join(splitDir, 'starter.cpp'), 'split-project/starter')) return false
  const starterObj = join(temporaryDirectory, 'split-starter.o')
  ok = compileOk(compiler, join(splitDir, 'starter.cpp'), starterObj, 'split-project/starter:compile') && ok
  if (ok) {
    ok = linkOk(compiler, [starterObj], starterBin, 'split-project/starter:link') && ok
    ok = expectPassMarker(starterBin, 'split-project', 'split-project/starter:run') && ok
  }

  // Wrong fix: the fee body in the header, included by two units. Each unit
  // compiles; the link must fail on the duplicate definition.
  const wrongMainObj = join(temporaryDirectory, 'split-wrong-main.o')
  const wrongExtraObj = join(temporaryDirectory, 'split-wrong-extra.o')
  const wrongBin = join(temporaryDirectory, 'split-wrong')
  if (missing(join(splitDir, 'wrong-main.cpp'), 'split-project/wrong-duplicate')) return false
  if (missing(join(splitDir, 'wrong-extra.cpp'), 'split-project/wrong-duplicate')) return false
  let wrongOk = compileOk(compiler, join(splitDir, 'wrong-main.cpp'), wrongMainObj, 'split-project/wrong-duplicate:main')
  wrongOk = compileOk(compiler, join(splitDir, 'wrong-extra.cpp'), wrongExtraObj, 'split-project/wrong-duplicate:extra') && wrongOk
  if (wrongOk) {
    ok = expectLinkFail(compiler, [wrongMainObj, wrongExtraObj], wrongBin, 'split-project/wrong-duplicate:link') && ok
  } else {
    ok = false
  }
  return ok
}

function verifyLinkError(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  // Starter: compiles cleanly (the declaration suffices), then the link of
  // its lone object must fail: no unit defines parcels::fee_for.
  const starterObj = join(temporaryDirectory, 'link-starter.o')
  const starterBin = join(temporaryDirectory, 'link-starter')
  if (missing(join(linkDir, 'starter.cpp'), 'link-error/starter')) return false
  ok = compileOk(compiler, join(linkDir, 'starter.cpp'), starterObj, 'link-error/starter:compile') && ok
  if (ok) {
    ok = expectLinkFail(compiler, [starterObj], starterBin, 'link-error/starter:link') && ok
  }

  // Solution: both units compile, the join succeeds, the checks pass.
  const calcObj = join(temporaryDirectory, 'link-calc.o')
  const solutionObj = join(temporaryDirectory, 'link-solution.o')
  const solutionBin = join(temporaryDirectory, 'link-solution')
  if (missing(join(linkDir, 'calc.cpp'), 'link-error/solution')) return false
  if (missing(join(linkDir, 'solution.cpp'), 'link-error/solution')) return false
  ok = compileOk(compiler, join(linkDir, 'calc.cpp'), calcObj, 'link-error/solution:calc') && ok
  ok = compileOk(compiler, join(linkDir, 'solution.cpp'), solutionObj, 'link-error/solution:main') && ok
  if (ok) {
    ok = linkOk(compiler, [calcObj, solutionObj], solutionBin, 'link-error/solution:link') && ok
    ok = expectPassMarker(solutionBin, 'link-error', 'link-error/solution:run') && ok
  }

  // Wrong fix: a different-signature overload compiles but leaves the
  // declared signature undefined, so the link must still fail.
  const wrongObj = join(temporaryDirectory, 'link-wrong.o')
  const wrongBin = join(temporaryDirectory, 'link-wrong')
  if (missing(join(linkDir, 'wrong-signature.cpp'), 'link-error/wrong-signature')) return false
  let wrongOk = compileOk(compiler, join(linkDir, 'wrong-signature.cpp'), wrongObj, 'link-error/wrong-signature:compile')
  wrongOk = compileOk(compiler, join(linkDir, 'solution.cpp'), solutionObj, 'link-error/wrong-signature:main') && wrongOk
  if (wrongOk) {
    ok = expectLinkFail(compiler, [solutionObj, wrongObj], wrongBin, 'link-error/wrong-signature:link') && ok
  } else {
    ok = false
  }
  return ok
}

function verifyGuardNamespace(compiler: Compiler, temporaryDirectory: string): boolean {
  let ok = true
  // Starter: the shared guard empties the second header, so the unit is
  // refused at the compile stage.
  const starterObj = join(temporaryDirectory, 'guard-starter.o')
  if (missing(join(guardDir, 'starter.cpp'), 'guard-namespace/starter')) return false
  ok = expectCompileFail(compiler, join(guardDir, 'starter.cpp'), starterObj, 'guard-namespace/starter') && ok

  // Solution: three units compile in either header order, link, and pass.
  const parcelsObj = join(temporaryDirectory, 'guard-parcels.o')
  const ratesObj = join(temporaryDirectory, 'guard-rates.o')
  const solutionObj = join(temporaryDirectory, 'guard-solution.o')
  const solutionBin = join(temporaryDirectory, 'guard-solution')
  if (missing(join(guardDir, 'parcels.cpp'), 'guard-namespace/solution')) return false
  if (missing(join(guardDir, 'rates.cpp'), 'guard-namespace/solution')) return false
  if (missing(join(guardDir, 'solution.cpp'), 'guard-namespace/solution')) return false
  ok = compileOk(compiler, join(guardDir, 'parcels.cpp'), parcelsObj, 'guard-namespace/solution:parcels') && ok
  ok = compileOk(compiler, join(guardDir, 'rates.cpp'), ratesObj, 'guard-namespace/solution:rates') && ok
  ok = compileOk(compiler, join(guardDir, 'solution.cpp'), solutionObj, 'guard-namespace/solution:main') && ok
  if (ok) {
    ok = linkOk(compiler, [parcelsObj, ratesObj, solutionObj], solutionBin, 'guard-namespace/solution:link') && ok
    ok = expectPassMarker(solutionBin, 'guard-namespace', 'guard-namespace/solution:run') && ok
  }

  // Wrong fix: reordering the broken pair instead of fixing the shared
  // macro. Still refused at the compile stage.
  const wrongObj = join(temporaryDirectory, 'guard-wrong.o')
  if (missing(join(guardDir, 'wrong-same-guard.cpp'), 'guard-namespace/wrong-same-guard')) return false
  ok = expectCompileFail(compiler, join(guardDir, 'wrong-same-guard.cpp'), wrongObj, 'guard-namespace/wrong-same-guard') && ok

  // The using-directive pollution has no runtime symptom by design; the note
  // records the reviewer check instead.
  if (missing(join(guardDir, 'wrong-fix-note.md'), 'guard-namespace/wrong-fix-note')) {
    ok = false
  } else {
    console.log('PASS guard-namespace/wrong-using-note: documented reviewer check, none invented')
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

    temporaryDirectory = mkdtempSync(join(tmpdir(), 'cpp-oops-headers-'))
    let ok = true
    ok = verifySplitProject(compiler, temporaryDirectory) && ok
    ok = verifyLinkError(compiler, temporaryDirectory) && ok
    ok = verifyGuardNamespace(compiler, temporaryDirectory) && ok

    if (ok) {
      console.log('Headers practice verification passed: 3/3 exercises')
      return
    }
    console.error('Headers practice verification failed')
    process.exitCode = 1
  } catch (error: unknown) {
    console.error(
      `Headers practice verification could not run: ${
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
