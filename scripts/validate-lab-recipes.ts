// Recipe ⇄ disk validator for the practice lab: every on-disk exercise must
// have an honest recipe (or an explicit disable), and every recipe path must
// exist. Run: npx tsx scripts/validate-lab-recipes.ts (wired into check:fast).

import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { LAB_DISABLED, LAB_OVERRIDES, labRecipeFor, recipeKey } from '../src/practice/lab-recipes.ts'

const practiceRoot = join(process.cwd(), 'practice')

/** Directories under practice/ that are shared support, not exercises. */
const SHARED_DIRS: ReadonlySet<string> = new Set(['practice/raii/support'])

const errors: string[] = []

function fail(message: string): void {
  errors.push(message)
}

function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

let topics: string[]
try {
  topics = readdirSync(practiceRoot)
    .filter((entry) => isDirectory(join(practiceRoot, entry)))
    .sort()
} catch {
  console.error(`validate-lab-recipes: cannot read directory ${practiceRoot}`)
  process.exit(1)
}

let checked = 0

for (const topic of topics) {
  const topicPath = join(practiceRoot, topic)
  const dirs = readdirSync(topicPath)
    .filter((entry) => isDirectory(join(topicPath, entry)))
    .sort()
  for (const dir of dirs) {
    const relative = `practice/${topic}/${dir}`
    if (!existsSync(join(topicPath, dir, 'starter.cpp'))) {
      if (!SHARED_DIRS.has(relative)) {
        fail(`non-exercise directory without starter.cpp: ${relative}`)
      }
      continue
    }
    checked += 1
    const key = recipeKey(topic, dir)
    if (LAB_DISABLED.has(key)) {
      if (labRecipeFor(topic, dir) !== null) {
        fail(`${key} is disabled but labRecipeFor returned a recipe`)
      }
      continue
    }
    const recipe = labRecipeFor(topic, dir)
    if (recipe === null) {
      fail(`${key} has no recipe and is not listed in LAB_DISABLED`)
      continue
    }
    if (recipe.files.length === 0) fail(`${key}: recipe lists no files`)
    if (recipe.compile.length === 0) fail(`${key}: recipe compiles nothing`)
    const fileSet = new Set(recipe.files)
    if (fileSet.size !== recipe.files.length) fail(`${key}: recipe lists duplicate files`)
    for (const path of recipe.files) {
      if (!existsSync(join(process.cwd(), path))) {
        fail(`${key}: recipe file missing on disk: ${path}`)
      }
      const name = path.split('/').at(-1) ?? path
      if (name === 'README.md' || name.startsWith('wrong-') || name.startsWith('solution.')) {
        fail(`${key}: recipe must not ship reference-only file: ${path}`)
      }
    }
    for (const path of recipe.compile) {
      if (!fileSet.has(path)) fail(`${key}: compiled file not in the file set: ${path}`)
    }
    const editable = recipe.editable ?? recipe.compile
    for (const path of editable) {
      if (!fileSet.has(path)) fail(`${key}: editable file not in the file set: ${path}`)
    }
    const starter = `practice/${topic}/${dir}/starter.cpp`
    if (!fileSet.has(starter)) fail(`${key}: starter.cpp must be in the recipe file set`)
  }
}

function assertKeyExists(key: string, source: string): void {
  const [topic, dir] = key.split('/')
  if (
    topic === undefined ||
    dir === undefined ||
    !isDirectory(join(practiceRoot, topic, dir)) ||
    !existsSync(join(practiceRoot, topic, dir, 'starter.cpp'))
  ) {
    fail(`${source} key without a matching exercise directory: ${key}`)
  }
}

for (const key of Object.keys(LAB_OVERRIDES)) assertKeyExists(key, 'override')
for (const key of LAB_DISABLED) assertKeyExists(key, 'disabled')

if (errors.length > 0) {
  for (const message of errors) {
    console.error(`validate-lab-recipes: ${message}`)
  }
  console.error(`validate-lab-recipes: ${errors.length} error(s)`)
  process.exit(1)
}

console.log(`validate-lab-recipes: ${checked} exercise(s) checked`)
