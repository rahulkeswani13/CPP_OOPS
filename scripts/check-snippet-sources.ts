// Gate: every runnable quiz fence in a lesson must be extracted and compiled by
// its topic's snippet verifier, and every extraction must name a quiz that
// exists. Fragment fences are intentionally hand-amplified and are out of scope
// (see docs/curriculum-coverage.md → Known gaps).
// Run: npx tsx scripts/check-snippet-sources.ts [--list]
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildLesson } from '../src/lessons/parse.ts'

/** Topic ids whose verifier filename does not follow verify-<topic>-snippets.ts. */
const SCRIPT_FOR_TOPIC: Record<string, string> = {
  'reading-primer': 'scripts/verify-primer-snippets.ts',
  raii: 'scripts/verify-raii-snippets.ts',
}

interface Entry {
  topic: string
  lessonFile: string
  script: string
  runnable: string[]
  quizIds: Set<string>
}

function collect(): Entry[] {
  const entries: Entry[] = []
  for (const file of readdirSync('lessons').sort()) {
    if (!file.endsWith('.md')) continue
    const lessonFile = join('lessons', file)
    const { lesson } = buildLesson(readFileSync(lessonFile, 'utf8'))
    if (lesson === null) continue
    const topic = lesson.frontmatter.id
    if (topic === 'template-note') continue
    const runnable: string[] = []
    const quizIds = new Set<string>()
    for (const level of lesson.levels) {
      for (const quiz of level.quizzes) {
        if (quiz.id !== undefined) quizIds.add(quiz.id)
        if ('code' in quiz && typeof quiz.code === 'string' && quiz.code.includes('int main')) {
          runnable.push(quiz.id ?? `(missing @id: ${quiz.format})`)
        }
      }
    }
    entries.push({
      topic,
      lessonFile,
      script: SCRIPT_FOR_TOPIC[topic] ?? `scripts/verify-${topic}-snippets.ts`,
      runnable,
      quizIds,
    })
  }
  return entries
}

const entries = collect()

if (process.argv.includes('--list')) {
  for (const entry of entries) {
    console.log(`${entry.topic} (${entry.lessonFile}) -> ${entry.script}: ${entry.runnable.length} runnable fence(s)`)
    for (const id of entry.runnable) console.log(`   codeFor(lesson, '${id}')`)
  }
  process.exit(0)
}

const issues: string[] = []
for (const entry of entries) {
  let text = ''
  try {
    text = readFileSync(entry.script, 'utf8')
  } catch {
    issues.push(`${entry.topic}: missing verifier ${entry.script}`)
    continue
  }
  const extracted = new Set(
    [...text.matchAll(/codeFor\((?:lesson,\s*)?'([^']+)'\)/g)].map((match) => match[1] ?? ''),
  )
  for (const id of entry.runnable) {
    if (!extracted.has(id)) {
      issues.push(`${entry.lessonFile}: runnable fence '${id}' is not extracted in ${entry.script}`)
    }
  }
  for (const id of extracted) {
    if (!entry.quizIds.has(id)) {
      issues.push(`${entry.script}: codeFor('${id}') names no quiz in ${entry.lessonFile}`)
    }
  }
}

if (issues.length === 0) {
  console.log('check:snippets: every runnable quiz fence is extracted by its verifier')
} else {
  for (const issue of issues) console.log(`FAIL ${issue}`)
  console.error(`check:snippets: ${issues.length} violation(s)`)
  process.exit(1)
}
