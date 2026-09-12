// Dev-only practice-lab runner: writes a submission into a temp tree,
// compiles it with the same toolchain the verify scripts trust, runs the
// binary under a hard timeout, and returns the compile and run phases
// separately. Node-only module — imported by the Vite dev middleware,
// verify:lab, and unit tests; never reachable from the built site.

import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { LabRecipe } from '../../src/practice/lab-recipes.ts'

export const COMPILE_TIMEOUT_MS = 15_000
export const DEFAULT_RUN_TIMEOUT_MS = 5_000
export const MAX_RUN_TIMEOUT_MS = 15_000
export const OUTPUT_LIMIT_BYTES = 64 * 1024
export const SUBMISSION_LIMIT_BYTES = 1024 * 1024

/** practice/-relative path → file text, exactly the recipe's file set. */
export interface SubmissionFiles {
  readonly [relativePath: string]: string
}

export interface PhaseResult {
  readonly status: number | null
  readonly signal: NodeJS.Signals | null
  readonly stdout: string
  readonly stderr: string
  readonly timedOut: boolean
}

export interface LabCompiler {
  readonly command: string
  readonly version: string
}

export interface LabRunResult {
  readonly compiler: LabCompiler
  readonly command: readonly string[]
  readonly compile: PhaseResult
  /** null when compilation produced no binary. */
  readonly run: PhaseResult | null
}

/** Malformed submission: missing/extra files, unsafe paths, or too large. */
export class LabSubmissionError extends Error {}

const SAFE_PATH = /^[a-zA-Z0-9_./-]+$/

function asText(value: string | Buffer | null | undefined): string {
  if (typeof value === 'string') return value
  if (value === null || value === undefined) return ''
  return value.toString('utf8')
}

let cachedCompiler: LabCompiler | null = null

/** Same detection the verify scripts use: CXX override honored, then c++ / clang++ / g++. */
export function detectCompiler(): LabCompiler {
  if (cachedCompiler !== null) return cachedCompiler
  const requested = process.env.CXX?.trim()
  const candidates = requested !== undefined && requested.length > 0
    ? [requested]
    : ['c++', 'clang++', 'g++']
  const failures: string[] = []

  for (const candidate of candidates) {
    let probe: ReturnType<typeof spawnSync>
    try {
      probe = spawnSync(candidate, ['--version'], { encoding: 'utf8', timeout: 5_000 })
    } catch (error) {
      failures.push(`${candidate}: ${error instanceof Error ? error.message : String(error)}`)
      continue
    }
    if (probe.status === 0 && probe.error === undefined) {
      const firstLine = `${asText(probe.stdout)}\n${asText(probe.stderr)}`
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.length > 0)
      cachedCompiler = { command: candidate, version: firstLine ?? 'version unavailable' }
      return cachedCompiler
    }
    const reason = probe.error !== undefined
      ? probe.error.message
      : probe.signal !== null && probe.signal !== undefined
        ? `killed by ${probe.signal}`
        : `exit ${probe.status ?? 'unknown'}`
    failures.push(`${candidate}: ${reason}`)
  }

  const overrideNote = requested !== undefined && requested.length > 0
    ? ` CXX=${requested} was supplied.`
    : ''
  throw new Error(`could not find a working C++ compiler.${overrideNote}\n${failures.join('\n')}`)
}

/** Null when the submission matches the recipe exactly; otherwise a message. */
export function validateSubmission(recipe: LabRecipe, files: SubmissionFiles): string | null {
  if (recipe.compile.length === 0) return 'recipe has no files to compile'
  if (new Set(recipe.files).size !== recipe.files.length) return 'recipe lists duplicate files'
  const expected = new Set(recipe.files)
  for (const path of Object.keys(files)) {
    if (!expected.has(path)) return `unexpected file: ${path}`
  }
  let totalBytes = 0
  for (const path of recipe.files) {
    if (!Object.prototype.hasOwnProperty.call(files, path)) return `missing file: ${path}`
    if (!SAFE_PATH.test(path) || path.startsWith('/') || path.split('/').includes('..')) {
      return `unsupported path: ${path}`
    }
    const content = files[path]
    if (typeof content !== 'string') return `file content must be text: ${path}`
    totalBytes += Buffer.byteLength(content, 'utf8')
  }
  if (totalBytes > SUBMISSION_LIMIT_BYTES) return 'submission is too large'
  return null
}

/** Compiler argv after the executable: standard flags, recipe flags, sources, -o. */
export function compileArguments(recipe: LabRecipe, outputPath: string): string[] {
  return [
    '-std=c++20',
    '-Wall',
    '-Wextra',
    '-Wpedantic',
    ...(recipe.flags ?? []),
    ...recipe.compile,
    '-o',
    outputPath,
  ]
}

interface LimitedCollector {
  push(chunk: Buffer): void
  text(): string
}

/** Collect one stream, capped at OUTPUT_LIMIT_BYTES with an explicit suffix. */
function createLimitedCollector(): LimitedCollector {
  const chunks: Buffer[] = []
  let size = 0
  let truncated = false
  return {
    push(chunk: Buffer): void {
      if (size >= OUTPUT_LIMIT_BYTES) {
        truncated = true
        return
      }
      const room = OUTPUT_LIMIT_BYTES - size
      if (chunk.length > room) {
        chunks.push(chunk.subarray(0, room))
        size = OUTPUT_LIMIT_BYTES
        truncated = true
      } else {
        chunks.push(chunk)
        size += chunk.length
      }
    },
    text(): string {
      const text = Buffer.concat(chunks).toString('utf8')
      return truncated ? `${text}\n… output truncated …` : text
    },
  }
}

/** Spawn one process, capture capped output, kill the whole group on timeout. */
function runProcess(
  command: string,
  args: readonly string[],
  options: { cwd: string; timeoutMs: number },
): Promise<PhaseResult> {
  return new Promise((resolvePromise) => {
    let timedOut = false
    let settled = false
    const out = createLimitedCollector()
    const err = createLimitedCollector()

    let child: ReturnType<typeof spawn>
    try {
      child = spawn(command, [...args], {
        cwd: options.cwd,
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: true,
      })
    } catch (error) {
      resolvePromise({
        status: null,
        signal: null,
        stdout: '',
        stderr: error instanceof Error ? error.message : String(error),
        timedOut: false,
      })
      return
    }

    const childPid = child.pid
    const timer = setTimeout(() => {
      timedOut = true
      // The child leads its own process group (detached), so a negative pid
      // kills the program with anything it spawned. POSIX-only; this repo
      // targets macOS/Linux dev machines.
      if (childPid !== undefined) {
        try {
          process.kill(-childPid, 'SIGKILL')
        } catch {
          // The group may already be gone; the direct kill below still runs.
        }
      }
      try {
        child.kill('SIGKILL')
      } catch {
        // Already dead.
      }
    }, options.timeoutMs)

    const finish = (
      status: number | null,
      signal: NodeJS.Signals | null,
      spawnError: Error | undefined,
    ): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      const stderrText = err.text()
      const spawnNote = spawnError !== undefined
        ? `${stderrText.length > 0 ? `${stderrText}\n` : ''}${spawnError.message}`
        : stderrText
      resolvePromise({ status, signal, stdout: out.text(), stderr: spawnNote, timedOut })
    }

    child.stdout?.on('data', (chunk: Buffer) => out.push(chunk))
    child.stderr?.on('data', (chunk: Buffer) => err.push(chunk))
    child.on('error', (error: Error) => finish(null, null, error))
    child.on('close', (status: number | null, signal: NodeJS.Signals | null) =>
      finish(status, signal, undefined))
  })
}

export interface RunSubmissionOptions {
  /** Keep the submission at this path (tests). Trees the runner created itself are always removed. */
  readonly tempRoot?: string
}

/** Write the submission, compile it, and run the binary under the recipe's timeout. */
export async function runSubmission(
  recipe: LabRecipe,
  files: SubmissionFiles,
  options: RunSubmissionOptions = {},
): Promise<LabRunResult> {
  const problem = validateSubmission(recipe, files)
  if (problem !== null) throw new LabSubmissionError(problem)
  const compiler = detectCompiler()
  const ownsTempRoot = options.tempRoot === undefined
  const tempRoot = options.tempRoot ?? mkdtempSync(join(tmpdir(), 'cpp-oops-lab-'))
  try {
    for (const path of recipe.files) {
      const target = join(tempRoot, path)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, files[path], 'utf8')
    }
    const binary = join(tempRoot, 'a.out')
    const args = compileArguments(recipe, binary)
    const command = [compiler.command, ...args]
    const compile = await runProcess(compiler.command, args, {
      cwd: tempRoot,
      timeoutMs: COMPILE_TIMEOUT_MS,
    })
    if (compile.status !== 0 || compile.timedOut) {
      return { compiler, command, compile, run: null }
    }
    const runTimeoutMs = Math.min(recipe.runTimeoutMs ?? DEFAULT_RUN_TIMEOUT_MS, MAX_RUN_TIMEOUT_MS)
    const run = await runProcess(binary, [], { cwd: tempRoot, timeoutMs: runTimeoutMs })
    return { compiler, command, compile, run }
  } finally {
    if (ownsTempRoot) rmSync(tempRoot, { recursive: true, force: true })
  }
}
