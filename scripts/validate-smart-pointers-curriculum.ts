// Curriculum structure, stable IDs, sources, copy limits and practice registration.
// Unit and exercise counts follow objective coverage.
// Run: npx tsx scripts/validate-smart-pointers-curriculum.ts. Exits non-zero on any violation.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { validateSmartPointersCurriculum } from '../src/curriculum/validate-smart-pointers.ts'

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
  const text = readFileSync(join(repoRoot, 'src', 'practice', 'smart-pointers.ts'), 'utf8')
  const found: string[] = []
  for (const match of text.matchAll(/directory:\s*'([^']+)'/g)) {
    if (match[1] !== undefined) found.push(match[1])
  }
  return found
}

const repoRoot = process.cwd()
const practiceRoot = join(repoRoot, 'practice', 'smart-pointers')
const dirs = exerciseDirs(practiceRoot)
const issues = validateSmartPointersCurriculum({
  raw: readFileSync(join(repoRoot, 'lessons', '22-smart-pointers.md'), 'utf8'),
  exerciseDirs: dirs,
  exerciseFiles: exerciseFiles(practiceRoot, dirs),
  registered: registryDirectories(repoRoot),
})

if (issues.length === 0) {
  console.log('validate:smart-pointers: all structural and content policy checks passed')
} else {
  for (const issue of issues) {
    console.log(`FAIL [${issue.rule}] ${issue.message}`)
  }
  console.error(`validate:smart-pointers: ${issues.length} violation(s)`)
  process.exit(1)
}
