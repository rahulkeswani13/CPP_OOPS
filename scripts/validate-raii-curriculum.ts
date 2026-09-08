// RAII curriculum gate: ten learning units per L1–L4 page, ten practice
// exercises, unique stable IDs, valid sources, content limits.
// Run: npm run validate:raii. Exits non-zero on any violation.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { validateRaiiCurriculum } from '../src/curriculum/validate.ts'

function exerciseDirs(practiceRoot: string): string[] {
  return readdirSync(practiceRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'support')
    .map((entry) => entry.name)
}

function exerciseFiles(practiceRoot: string, dirs: string[]): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const dir of dirs) {
    try {
      out[dir] = readdirSync(join(practiceRoot, dir))
    } catch {
      out[dir] = []
    }
  }
  return out
}

function registryDirectories(repoRoot: string): string[] {
  const text = readFileSync(join(repoRoot, 'src', 'practice', 'raii.ts'), 'utf8')
  const found: string[] = []
  for (const match of text.matchAll(/directory:\s*'([^']+)'/g)) {
    if (match[1] !== undefined) found.push(match[1])
  }
  return found
}

const repoRoot = process.cwd()
const practiceRoot = join(repoRoot, 'practice', 'raii')
const dirs = exerciseDirs(practiceRoot)
const issues = validateRaiiCurriculum({
  raw: readFileSync(join(repoRoot, 'lessons', '04-raii.md'), 'utf8'),
  exerciseDirs: dirs,
  exerciseFiles: exerciseFiles(practiceRoot, dirs),
  registered: registryDirectories(repoRoot),
})

if (issues.length === 0) {
  console.log('validate:raii: 40 learning units + 10 practice exercises, all policy checks passed')
} else {
  for (const issue of issues) {
    console.log(`FAIL [${issue.rule}] ${issue.message}`)
  }
  console.error(`validate:raii: ${issues.length} violation(s)`)
  process.exit(1)
}
