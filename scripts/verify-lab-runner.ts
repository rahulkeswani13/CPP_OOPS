// Verify the practice-lab runner: compile and run a tiny program, then kill
// a timed-out one, and confirm no temp trees are left behind.
// Run from anywhere: node --import tsx scripts/verify-lab-runner.ts
// (part of check:all). Set CXX to override the detected compiler.

import { readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { detectCompiler, runSubmission } from '../dev/practice-lab/runner.ts'

let failures = 0
let checks = 0

function check(name: string, ok: boolean, detail: string): void {
  checks += 1
  if (ok) {
    console.log(`PASS ${name}: ${detail}`)
    return
  }
  failures += 1
  console.error(`FAIL ${name}: ${detail}`)
}

function labTempDirs(): number {
  try {
    return readdirSync(tmpdir()).filter((entry) => entry.startsWith('cpp-oops-lab-')).length
  } catch {
    return -1
  }
}

async function main(): Promise<void> {
  const compiler = detectCompiler()
  console.log(`compiler: ${compiler.command}`)
  console.log(`version: ${compiler.version}`)

  const before = labTempDirs()

  const hello = await runSubmission(
    {
      files: ['practice/lab-runner-hello/main.cpp'],
      compile: ['practice/lab-runner-hello/main.cpp'],
    },
    {
      'practice/lab-runner-hello/main.cpp':
        '#include <iostream>\nint main() { std::cout << 42 << std::endl; return 0; }\n',
    },
  )
  check(
    'hello/compile',
    hello.compile.status === 0 && !hello.compile.timedOut,
    `exit ${hello.compile.status}${hello.compile.timedOut ? ' (timed out)' : ''}`,
  )
  check(
    'hello/run',
    hello.run !== null && hello.run.status === 0 && hello.run.stdout.trim() === '42',
    `stdout ${JSON.stringify(hello.run?.stdout.trim() ?? '')}, exit ${hello.run?.status ?? 'none'}`,
  )

  const spin = await runSubmission(
    {
      files: ['practice/lab-runner-spin/main.cpp'],
      compile: ['practice/lab-runner-spin/main.cpp'],
      runTimeoutMs: 500,
    },
    { 'practice/lab-runner-spin/main.cpp': 'int main() { for (;;) {} }\n' },
  )
  check(
    'spin/compile',
    spin.compile.status === 0 && !spin.compile.timedOut,
    `exit ${spin.compile.status}`,
  )
  check(
    'spin/timeout',
    spin.run !== null && spin.run.timedOut && spin.run.signal === 'SIGKILL',
    `timedOut ${spin.run?.timedOut ?? 'none'}, signal ${spin.run?.signal ?? 'none'}`,
  )

  const after = labTempDirs()
  check(
    'cleanup',
    before === after,
    `cpp-oops-lab-* temp dirs before ${before}, after ${after}`,
  )

  if (failures === 0) {
    console.log(`Practice lab runner verification passed: ${checks}/${checks} checks`)
    return
  }
  console.error(`Practice lab runner verification failed: ${failures} check(s) failed`)
  process.exitCode = 1
}

main().catch((error: unknown) => {
  console.error(
    `Practice lab runner verification could not run: ${
      error instanceof Error ? error.message : String(error)
    }`,
  )
  process.exitCode = 1
})
