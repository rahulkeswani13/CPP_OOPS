// Verify the standalone functions practice set.
// Run from any directory with: npx tsx scripts/verify-functions-practice.ts
// Set CXX to a compiler executable when the default detector is not suitable.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const compileTimeoutMs = 15_000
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

/** Expected outcome of one runnable file. Most starters compile and fail
 *  their checks at runtime (`run-fail`); the const-borrow starter and its
 *  wrong fix are refused by the compiler instead (`compile-fail`). */
type FileOutcome = 'pass' | 'run-fail' | 'compile-fail'

type Exercise = {
  id: string
  directory: string
  starter: Exclude<FileOutcome, 'pass'>
}

type WrongVariant = {
  id: string
  source: string
  outcome: FileOutcome
}

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const practiceRoot = join(repositoryRoot, 'practice', 'functions')

const exercises: Exercise[] = [
  { id: 'trace-calls', directory: join(practiceRoot, 'trace-calls'), starter: 'run-fail' },
  { id: 'const-borrow', directory: join(practiceRoot, 'const-borrow'), starter: 'compile-fail' },
  { id: 'reseat-proof', directory: join(practiceRoot, 'reseat-proof'), starter: 'run-fail' },
  { id: 'dangling-diagnose', directory: join(practiceRoot, 'dangling-diagnose'), starter: 'run-fail' },
  { id: 'recurse-sum', directory: join(practiceRoot, 'recurse-sum'), starter: 'run-fail' },
]

/** Wrong fixes that are refused by the compiler (rejection cases) instead of
 *  compiling and failing their checks at runtime. */
const compileFailWrongs: Record<string, string[]> = {
  'const-borrow': ['wrong-nonconst.cpp'],
}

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

function compilerArguments(
  source: string,
  binary: string,
): string[] {
  return [
    '-std=c++20',
    '-Wall',
    '-Wextra',
    '-Wpedantic',
    source,
    '-o',
    binary,
  ]
}

function compile(
  compiler: Compiler,
  source: string,
  binary: string,
  exerciseId: string,
  variant: string,
): CommandResult {
  const result = runCommand(
    compiler.command,
    compilerArguments(source, binary),
    repositoryRoot,
    compileTimeoutMs,
  )
  if (result.status === 0 && result.error === undefined) {
    return result
  }

  console.error(`FAIL ${exerciseId}/${variant}: compilation failed`)
  console.error(diagnostic(result))
  return result
}

function runBinary(
  binary: string,
): CommandResult {
  return runCommand(binary, [], repositoryRoot, runTimeoutMs)
}

function verifySolution(
  compiler: Compiler,
  exercise: Exercise,
  temporaryDirectory: string,
): boolean {
  const source = join(exercise.directory, 'solution.cpp')
  const binary = join(temporaryDirectory, `${exercise.id}-solution`)
  if (!existsSync(source)) {
    console.error(`FAIL ${exercise.id}/solution: missing ${source}`)
    return false
  }
  const compiled = compile(compiler, source, binary, exercise.id, 'solution')
  if (compiled.status !== 0 || compiled.error !== undefined) {
    return false
  }

  const result = runBinary(binary)
  const expectedMarker = `PASS: ${exercise.id}`
  if (result.status === 0 && result.error === undefined &&
      result.stdout.includes(expectedMarker)) {
    console.log(`PASS ${exercise.id}/solution: compile + deterministic run`)
    return true
  }

  console.error(`FAIL ${exercise.id}/solution: expected ${expectedMarker}`)
  console.error(diagnostic(result))
  return false
}

function verifyStarter(
  compiler: Compiler,
  exercise: Exercise,
  temporaryDirectory: string,
): boolean {
  const source = join(exercise.directory, 'starter.cpp')
  const binary = join(temporaryDirectory, `${exercise.id}-starter`)
  if (!existsSync(source)) {
    console.error(`FAIL ${exercise.id}/starter: missing ${source}`)
    return false
  }
  const compiled = runCommand(
    compiler.command,
    compilerArguments(source, binary),
    repositoryRoot,
    compileTimeoutMs,
  )
  if (exercise.starter === 'compile-fail') {
    if ((compiled.status !== 0 || compiled.error !== undefined) &&
        compiled.timedOut === false) {
      console.log(`PASS ${exercise.id}/starter: refused as intended (no binary)`)
      return true
    }
    console.error(`FAIL ${exercise.id}/starter: expected a compile refusal`)
    console.error(diagnostic(compiled))
    return false
  }

  if (compiled.status !== 0 || compiled.error !== undefined) {
    console.error(`FAIL ${exercise.id}/starter: compilation failed`)
    console.error(diagnostic(compiled))
    return false
  }

  const result = runBinary(binary)
  const expectedMarker = `FAIL: ${exercise.id}:`
  if (result.status !== null && result.status > 0 && result.error === undefined &&
      result.stderr.includes(expectedMarker)) {
    console.log(
      `PASS ${exercise.id}/starter: intentional check failure (exit ${result.status})`,
    )
    return true
  }

  console.error(
    `FAIL ${exercise.id}/starter: expected ${expectedMarker} with a nonzero exit`,
  )
  console.error(diagnostic(result))
  return false
}

function wrongVariants(exercise: Exercise): WrongVariant[] {
  let entries: string[]
  try {
    entries = readdirSync(exercise.directory)
  } catch {
    return []
  }
  const rejects = compileFailWrongs[exercise.id] ?? []
  return entries
    .filter((entry) => entry.startsWith('wrong-') && entry.endsWith('.cpp'))
    .sort()
    .map((entry) => ({
      id: entry.replace(/\.cpp$/, ''),
      source: join(exercise.directory, entry),
      outcome: (rejects.includes(entry) ? 'compile-fail' : 'run-fail') as FileOutcome,
    }))
}

function verifyWrongVariant(
  compiler: Compiler,
  exercise: Exercise,
  variant: WrongVariant,
  temporaryDirectory: string,
): boolean {
  const binary = join(temporaryDirectory, `${exercise.id}-${variant.id}`)
  const compiled = runCommand(
    compiler.command,
    compilerArguments(variant.source, binary),
    repositoryRoot,
    compileTimeoutMs,
  )
  if (variant.outcome === 'compile-fail') {
    if ((compiled.status !== 0 || compiled.error !== undefined) &&
        compiled.timedOut === false) {
      console.log(`PASS ${exercise.id}/${variant.id}: refused as intended (no binary)`)
      return true
    }
    console.error(`FAIL ${exercise.id}/${variant.id}: expected a compile refusal`)
    console.error(diagnostic(compiled))
    return false
  }

  if (compiled.status !== 0 || compiled.error !== undefined) {
    console.error(`FAIL ${exercise.id}/${variant.id}: compilation failed`)
    console.error(diagnostic(compiled))
    return false
  }

  const result = runBinary(binary)
  const expectedMarker = `FAIL: ${exercise.id}:`
  if (result.status !== null && result.status > 0 && result.error === undefined &&
      result.stderr.includes(expectedMarker)) {
    console.log(
      `PASS ${exercise.id}/${variant.id}: rejected as intended (exit ${result.status})`,
    )
    return true
  }

  console.error(
    `FAIL ${exercise.id}/${variant.id}: expected ${expectedMarker} with a nonzero exit`,
  )
  console.error(diagnostic(result))
  return false
}

function verifyWrongFixes(
  compiler: Compiler,
  exercise: Exercise,
  temporaryDirectory: string,
): boolean {
  const variants = wrongVariants(exercise)
  if (variants.length === 0) {
    const note = join(exercise.directory, 'wrong-fix-note.md')
    if (existsSync(note)) {
      console.log(`PASS ${exercise.id}/wrong-fixes: documented note, none natural`)
      return true
    }
    console.error(
      `FAIL ${exercise.id}/wrong-fixes: no wrong-*.cpp files and no wrong-fix-note.md`,
    )
    return false
  }

  let ok = true
  for (const variant of variants) {
    if (!verifyWrongVariant(compiler, exercise, variant, temporaryDirectory)) {
      ok = false
    }
  }
  return ok
}

function main(): void {
  let temporaryDirectory: string | undefined
  let failures = 0
  let checks = 0

  try {
    const compiler = detectCompiler()
    console.log(`compiler: ${compiler.command}`)
    console.log(`version: ${compiler.version}`)
    console.log(`standard: C++20; run timeout: ${runTimeoutMs}ms`)

    // Each exercise is self-contained: every .cpp carries its own tiny
    // `require` helper using only lesson vocabulary, so no shared support
    // directory is needed (or checked) here.

    temporaryDirectory = mkdtempSync(join(tmpdir(), 'cpp-oops-functions-'))
    for (const exercise of exercises) {
      checks += 1
      if (!verifySolution(compiler, exercise, temporaryDirectory)) {
        failures += 1
      }
      checks += 1
      if (!verifyStarter(compiler, exercise, temporaryDirectory)) {
        failures += 1
      }
      for (const variant of wrongVariants(exercise)) {
        checks += 1
        if (!verifyWrongVariant(compiler, exercise, variant, temporaryDirectory)) {
          failures += 1
        }
      }
      if (wrongVariants(exercise).length === 0) {
        checks += 1
        if (!verifyWrongFixes(compiler, exercise, temporaryDirectory)) {
          failures += 1
        }
      }
    }

    if (failures === 0) {
      console.log(`Functions practice verification passed: ${checks}/${checks} checks`)
      return
    }
    console.error(`Functions practice verification failed: ${failures} check(s) failed`)
    process.exitCode = 1
  } catch (error: unknown) {
    console.error(
      `Functions practice verification could not run: ${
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
