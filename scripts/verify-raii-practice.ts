// Verify the standalone RAII practice set.
// Run from any directory with: npx tsx scripts/verify-raii-practice.ts
// Set CXX to a compiler executable when the default detector is not suitable.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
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

type Exercise = {
  id: string
  directory: string
}

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const practiceRoot = join(repositoryRoot, 'practice', 'raii')
const supportRoot = join(practiceRoot, 'support')

const exercises: Exercise[] = [
  { id: 'trace', directory: join(practiceRoot, 'trace') },
  { id: 'guard-basics', directory: join(practiceRoot, 'guard-basics') },
  {
    id: 'duplicate-release',
    directory: join(practiceRoot, 'duplicate-release'),
  },
  { id: 'move-extension', directory: join(practiceRoot, 'move-extension') },
]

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
    '-I',
    supportRoot,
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
  variant: 'starter' | 'solution',
): boolean {
  const result = runCommand(
    compiler.command,
    compilerArguments(source, binary),
    repositoryRoot,
    compileTimeoutMs,
  )
  if (result.status === 0 && result.error === undefined) {
    return true
  }

  console.error(`FAIL ${exerciseId}/${variant}: compilation failed`)
  console.error(diagnostic(result))
  return false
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
  if (!compile(compiler, source, binary, exercise.id, 'solution')) {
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
  if (!compile(compiler, source, binary, exercise.id, 'starter')) {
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

function main(): void {
  let temporaryDirectory: string | undefined
  let failures = 0

  try {
    const compiler = detectCompiler()
    console.log(`compiler: ${compiler.command}`)
    console.log(`version: ${compiler.version}`)
    console.log(`standard: C++20; run timeout: ${runTimeoutMs}ms`)

    if (!existsSync(supportRoot)) {
      throw new Error(`missing shared support directory: ${supportRoot}`)
    }

    temporaryDirectory = mkdtempSync(join(tmpdir(), 'cpp-oops-raii-'))
    for (const exercise of exercises) {
      if (!verifySolution(compiler, exercise, temporaryDirectory)) {
        failures += 1
      }
      if (!verifyStarter(compiler, exercise, temporaryDirectory)) {
        failures += 1
      }
    }

    const checks = exercises.length * 2
    if (failures === 0) {
      console.log(`RAII practice verification passed: ${checks}/${checks} checks`)
      return
    }
    console.error(`RAII practice verification failed: ${failures} check(s) failed`)
    process.exitCode = 1
  } catch (error: unknown) {
    console.error(
      `RAII practice verification could not run: ${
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
