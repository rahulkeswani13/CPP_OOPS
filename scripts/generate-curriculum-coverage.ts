// Generate/check the mechanical inventory block in docs/curriculum-coverage.md.
// Default mode is read-only check; pass --write to intentionally update it.

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  collectCurriculumInventory,
  renderCurriculumInventory,
  replaceGeneratedBlock,
} from './lib/curriculum-inventory.ts'

const args = new Set(process.argv.slice(2))
const known = new Set(['--check', '--write'])
const unknown = [...args].filter((arg) => !known.has(arg))
if (unknown.length > 0 || (args.has('--check') && args.has('--write'))) {
  console.error('usage: tsx scripts/generate-curriculum-coverage.ts [--check|--write]')
  process.exit(1)
}

const write = args.has('--write')
const documentPath = join(process.cwd(), 'docs', 'curriculum-coverage.md')

try {
  const inventory = collectCurriculumInventory()
  const current = readFileSync(documentPath, 'utf8').replace(/\r\n/g, '\n')
  const expected = replaceGeneratedBlock(current, renderCurriculumInventory(inventory))
  if (write) {
    if (current !== expected) writeFileSync(documentPath, expected, 'utf8')
    console.log(`coverage:generate: ${current === expected ? 'already current' : 'wrote generated inventory'} (${inventory.topicCount} topics, ${inventory.quizCount} quizzes)`)
  } else if (current !== expected) {
    console.error('coverage:check: generated curriculum inventory is stale; run npm run coverage:generate')
    process.exitCode = 1
  } else {
    console.log(`coverage:check: generated curriculum inventory is current (${inventory.topicCount} topics, ${inventory.quizCount} quizzes)`)
  }
} catch (error: unknown) {
  console.error(`curriculum coverage: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
}

