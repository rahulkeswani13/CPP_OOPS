// Lesson validator: checks every lessons/*.md against the LESSON CONTRACT.
// Run: npm run validate (tsx scripts/validate-lessons.ts). Exits non-zero
// on any *error*. Warnings are printed but never
// fail (until all content layers land). Pass --strict to fail on warnings.
//
// Rules live in src/lessons/parse.ts; this script is I/O.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildLesson } from '../src/lessons/parse.ts'

const strict = process.argv.includes('--strict')

const lessonsDir = join(process.cwd(), 'lessons')

let files: string[]
try {
  files = readdirSync(lessonsDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
} catch {
  console.error(`validate-lessons: cannot read directory ${lessonsDir}`)
  process.exit(1)
}

if (files.length === 0) {
  console.error('validate-lessons: no lessons/*.md files found')
  process.exit(1)
}

let failed = 0
let warned = 0
for (const file of files) {
  const text = readFileSync(join(lessonsDir, file), 'utf8')
  const { lesson, issues } = buildLesson(text)
  if (lesson !== null && file !== `${lesson.frontmatter.id}.md`) {
    issues.push({
      rule: 'filename',
      message: `file name must equal the frontmatter id: expected \`${lesson.frontmatter.id}.md\`, found \`${file}\``,
      line: null,
      severity: 'error',
    })
  }
  const errors = issues.filter((i) => i.severity !== 'warning')
  const warnings = issues.filter((i) => i.severity === 'warning')
  if (errors.length > 0) {
    failed += 1
    console.log(`FAIL ${file}`)
    for (const issue of errors) {
      const where = issue.line === null ? '' : `:${issue.line}`
      console.log(`  ${file}${where} [${issue.rule}] ${issue.message}`)
    }
  } else if (warnings.length > 0) {
    warned += 1
    console.log(`warn ${file}`)
    for (const issue of warnings) {
      const where = issue.line === null ? '' : `:${issue.line}`
      console.log(`  ${file}${where} [${issue.rule}] ${issue.message}`)
    }
    if (strict) failed += 1
  } else {
    console.log(`ok   ${file}`)
  }
}

if (failed > 0) {
  console.error(`validate-lessons: ${failed}/${files.length} file(s) failed`)
  process.exit(1)
}
if (warned > 0) {
  console.log(`validate-lessons: ${files.length} file(s) passed with ${warned} file(s) carrying warnings`)
} else {
  console.log(`validate-lessons: ${files.length} file(s) passed`)
}
