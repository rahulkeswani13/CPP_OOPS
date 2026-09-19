// Pure curriculum inventory collection and rendering.
//
// This module deliberately reads the source files that describe the browser
// runtime and the verifiers instead of importing them. Importing either kind
// of file would load Vite-only `import.meta.glob` calls or execute a verifier's
// compiler sweep. The TypeScript compiler API gives us a structural, literal
// declaration check without executing authoring code.

import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import * as ts from 'typescript'
import { buildLesson } from '../../src/lessons/parse.ts'
import type { Lesson, LessonLevel, Quiz } from '../../src/lessons/types.ts'

export const GENERATED_BEGIN = '<!-- BEGIN GENERATED CURRICULUM INVENTORY -->'
export const GENERATED_END = '<!-- END GENERATED CURRICULUM INVENTORY -->'

export interface RegistryTopic {
  slug: string
  order: number
  title: string
}

export interface LevelInventory {
  level: 1 | 2 | 3 | 4
  quizCount: number
  quizIds: readonly string[]
}

export interface VerifierInventory {
  path: string
  declaredIds: readonly string[]
}

export interface TopicInventory {
  order: number
  slug: string
  /** The short title in the runtime registry. */
  title: string
  /** The title in the parsed lesson frontmatter. */
  lessonTitle: string
  lessonFile: string
  levels: readonly [LevelInventory, LevelInventory, LevelInventory, LevelInventory]
  quizCount: number
  quizCppFenceCount: number
  runnableQuizCppFenceCount: number
  sourceLinkCount: number
  sourceUrls: readonly string[]
  practiceExerciseIds: readonly string[]
  snippetVerifier: VerifierInventory
  practiceVerifier: VerifierInventory
}

export interface CurriculumInventory {
  topicCount: number
  lessonCount: number
  quizCount: number
  quizCppFenceCount: number
  runnableQuizCppFenceCount: number
  sourceLinkCount: number
  uniqueSourceUrlCount: number
  practiceExerciseCount: number
  topics: readonly TopicInventory[]
  sourceUrls: readonly string[]
}

export interface InventoryPaths {
  rootDir?: string
  registryFile?: string
  runtimeFile?: string
  lessonsDir?: string
  practiceSourceDir?: string
  practiceDiskDir?: string
  scriptsDir?: string
}

export class CurriculumInventoryError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CurriculumInventoryError'
  }
}

function fail(message: string): never {
  throw new CurriculumInventoryError(message)
}

function read(path: string): string {
  try {
    return readFileSync(path, 'utf8')
  } catch (error: unknown) {
    const detail = error instanceof Error ? `: ${error.message}` : ''
    fail(`cannot read ${path}${detail}`)
  }
}

function sourceFile(path: string, text: string): ts.SourceFile {
  return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
}

function unwrap(expression: ts.Expression): ts.Expression {
  let current = expression
  while (
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isParenthesizedExpression(current) ||
    ts.isTypeAssertionExpression(current
    )
  ) {
    current = current.expression
  }
  return current
}

function literalString(node: ts.Expression, context: string): string {
  if (ts.isStringLiteral(node)) return node.text
  fail(`${context} must be a string literal`)
}

function literalNumber(node: ts.Expression, context: string): number {
  if (ts.isNumericLiteral(node)) {
    const value = Number(node.text)
    if (Number.isInteger(value) && value >= 0) return value
  }
  fail(`${context} must be a non-negative integer literal`)
}

function propertyName(name: ts.PropertyName | undefined): string | undefined {
  if (name === undefined) return undefined
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text
  return undefined
}

function objectProperties(object: ts.ObjectLiteralExpression, context: string): Map<string, ts.PropertyAssignment> {
  const result = new Map<string, ts.PropertyAssignment>()
  for (const member of object.properties) {
    if (!ts.isPropertyAssignment(member)) {
      fail(`${context} contains a non-literal property`)
    }
    const name = propertyName(member.name)
    if (name === undefined) fail(`${context} contains a computed or unsupported property name`)
    if (result.has(name)) fail(`${context} declares duplicate property ${name}`)
    result.set(name, member)
  }
  return result
}

function requiredProperty(
  properties: Map<string, ts.PropertyAssignment>,
  key: string,
  context: string,
): ts.Expression {
  const value = properties.get(key)?.initializer
  if (value === undefined) fail(`${context} is missing property ${key}`)
  return unwrap(value)
}

function variableDeclarations(file: ts.SourceFile, name: string): ts.VariableDeclaration[] {
  const found: ts.VariableDeclaration[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name) {
      found.push(node)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found
}

function oneVariable(file: ts.SourceFile, name: string, context: string): ts.VariableDeclaration {
  const declarations = variableDeclarations(file, name)
  if (declarations.length !== 1) fail(`${context} must declare exactly one ${name} variable`)
  const declaration = declarations[0]
  if (declaration === undefined) fail(`${context} is missing ${name}`)
  return declaration
}

function arrayInitializer(declaration: ts.VariableDeclaration, context: string): ts.ArrayLiteralExpression {
  if (declaration.initializer === undefined) fail(`${context} is missing an initializer`)
  const expression = unwrap(declaration.initializer)
  if (!ts.isArrayLiteralExpression(expression)) fail(`${context} must be an array literal`)
  return expression
}

function objectInitializer(node: ts.Expression, context: string): ts.ObjectLiteralExpression {
  const expression = unwrap(node)
  if (!ts.isObjectLiteralExpression(expression)) fail(`${context} must be an object literal`)
  return expression
}

function identifier(node: ts.Expression, context: string): string {
  if (ts.isIdentifier(node)) return node.text
  fail(`${context} must be an identifier`)
}

function uniqueIds(ids: readonly string[], context: string): string[] {
  const seen = new Set<string>()
  for (const id of ids) {
    if (seen.has(id)) fail(`${context} declares duplicate ID ${id}`)
    seen.add(id)
  }
  return [...ids]
}

/** Parse the literal `entry('slug', order, 'title', ...)` calls in TOPICS. */
export function collectRegistryTopics(text: string, path = 'src/curriculum/registry.ts'): RegistryTopic[] {
  const file = sourceFile(path, text)
  const declaration = oneVariable(file, 'TOPICS', path)
  const array = arrayInitializer(declaration, `${path}: TOPICS`)
  const topics: RegistryTopic[] = []
  for (const [index, element] of array.elements.entries()) {
    if (!ts.isCallExpression(element) || !ts.isIdentifier(element.expression) || element.expression.text !== 'entry') {
      fail(`${path}: TOPICS[${index}] must be an entry(...) call`)
    }
    if (element.arguments.length < 3) fail(`${path}: TOPICS[${index}] entry needs slug, order, and title`)
    const slugNode = element.arguments[0]
    const orderNode = element.arguments[1]
    const titleNode = element.arguments[2]
    if (slugNode === undefined || orderNode === undefined || titleNode === undefined) {
      fail(`${path}: TOPICS[${index}] entry has missing arguments`)
    }
    topics.push({
      slug: literalString(slugNode, `${path}: TOPICS[${index}] slug`),
      order: literalNumber(orderNode, `${path}: TOPICS[${index}] order`),
      title: literalString(titleNode, `${path}: TOPICS[${index}] title`),
    })
  }
  if (topics.length === 0) fail(`${path}: TOPICS must not be empty`)
  uniqueIds(topics.map((topic) => topic.slug), `${path}: TOPICS slugs`)
  const orders = topics.map((topic) => String(topic.order))
  uniqueIds(orders, `${path}: TOPICS orders`)
  return topics.sort((a, b) => a.order - b.order)
}

interface RuntimeTopic {
  practiceDir: string
  exerciseArrayName: string
}

/**
 * Parse TOPIC_RUNTIME and the practice bundle literals without importing the
 * Vite-side module. The returned directory is the runtime's authoritative
 * practice directory for each topic.
 */
export function collectRuntimePracticeDirectories(
  text: string,
  path = 'src/curriculum/topic-runtime.ts',
): Map<string, RuntimeTopic> {
  const file = sourceFile(path, text)
  const bundles = new Map<string, { practiceDir: string; exerciseArrayName: string }>()
  const visitBundles = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text.endsWith('_PRACTICE') && node.initializer !== undefined) {
      const object = objectInitializer(node.initializer, `${path}: ${node.name.text}`)
      const properties = objectProperties(object, `${path}: ${node.name.text}`)
      const directory = literalString(requiredProperty(properties, 'practiceDir', `${path}: ${node.name.text}`), `${path}: ${node.name.text}.practiceDir`)
      const exercises = identifier(requiredProperty(properties, 'exercises', `${path}: ${node.name.text}`), `${path}: ${node.name.text}.exercises`)
      if (bundles.has(node.name.text)) fail(`${path}: duplicate practice bundle ${node.name.text}`)
      bundles.set(node.name.text, { practiceDir: directory, exerciseArrayName: exercises })
    }
    ts.forEachChild(node, visitBundles)
  }
  visitBundles(file)

  const runtime = oneVariable(file, 'TOPIC_RUNTIME', path)
  const runtimeObject = objectInitializer(runtime.initializer ?? fail(`${path}: TOPIC_RUNTIME is missing an initializer`), `${path}: TOPIC_RUNTIME`)
  const runtimeProperties = objectProperties(runtimeObject, `${path}: TOPIC_RUNTIME`)
  const result = new Map<string, RuntimeTopic>()
  for (const [slug, property] of runtimeProperties) {
    const topicObject = objectInitializer(property.initializer, `${path}: TOPIC_RUNTIME.${slug}`)
    const topicProperties = objectProperties(topicObject, `${path}: TOPIC_RUNTIME.${slug}`)
    const practice = unwrap(requiredProperty(topicProperties, 'practice', `${path}: TOPIC_RUNTIME.${slug}`))
    let practiceDir: string
    let exerciseArrayName: string
    if (ts.isCallExpression(practice) && ts.isIdentifier(practice.expression) && practice.expression.text === 'bundle') {
      const bundleArgument = practice.arguments[0]
      if (bundleArgument === undefined) fail(`${path}: TOPIC_RUNTIME.${slug}.practice bundle is missing`)
      const bundleName = identifier(bundleArgument, `${path}: TOPIC_RUNTIME.${slug}.practice bundle`)
      const bundle = bundles.get(bundleName) ?? fail(`${path}: TOPIC_RUNTIME.${slug} references unknown practice bundle ${bundleName}`)
      practiceDir = bundle.practiceDir
      exerciseArrayName = bundle.exerciseArrayName
    } else {
      const practiceObject = objectInitializer(practice, `${path}: TOPIC_RUNTIME.${slug}.practice`)
      const practiceProperties = objectProperties(practiceObject, `${path}: TOPIC_RUNTIME.${slug}.practice`)
      const kind = literalString(requiredProperty(practiceProperties, 'kind', `${path}: TOPIC_RUNTIME.${slug}.practice`), `${path}: TOPIC_RUNTIME.${slug}.practice.kind`)
      if (kind !== 'raii') fail(`${path}: TOPIC_RUNTIME.${slug}.practice has unsupported kind ${kind}`)
      // RAII intentionally has no TopicPracticeBundle because its renderer is
      // specialized, but its disk set still lives at practice/<slug>.
      practiceDir = slug
      exerciseArrayName = identifier(requiredProperty(topicProperties, 'exercises', `${path}: TOPIC_RUNTIME.${slug}`), `${path}: TOPIC_RUNTIME.${slug}.exercises`)
    }
    const runtimeExercises = identifier(requiredProperty(topicProperties, 'exercises', `${path}: TOPIC_RUNTIME.${slug}`), `${path}: TOPIC_RUNTIME.${slug}.exercises`)
    if (runtimeExercises !== exerciseArrayName) fail(`${path}: TOPIC_RUNTIME.${slug} runtime and practice bundle exercise arrays disagree`)
    result.set(slug, { practiceDir, exerciseArrayName })
  }
  if (result.size === 0) fail(`${path}: TOPIC_RUNTIME must not be empty`)
  return result
}

/** Parse one `...Exercises` array from a topic practice source file. */
export function collectPracticeExercises(text: string, path: string): { name: string; ids: string[] } {
  const file = sourceFile(path, text)
  const declarations = variableDeclarationsMatching(file, (name) => name.endsWith('Exercises'))
  if (declarations.length !== 1) fail(`${path} must declare exactly one *Exercises array`)
  const declaration = declarations[0]
  if (declaration === undefined) fail(`${path} is missing its exercises array`)
  const array = arrayInitializer(declaration, `${path}: ${nameOf(declaration)}`)
  const ids: string[] = []
  for (const [index, element] of array.elements.entries()) {
    const exercise = objectInitializer(element, `${path}: exercise ${index}`)
    const properties = objectProperties(exercise, `${path}: exercise ${index}`)
    ids.push(literalString(requiredProperty(properties, 'directory', `${path}: exercise ${index}`), `${path}: exercise ${index}.directory`))
  }
  if (ids.length === 0) fail(`${path}: exercises array must not be empty`)
  return { name: nameOf(declaration), ids: uniqueIds(ids, `${path}: exercises`) }
}

export function collectPracticeExerciseIds(text: string, path: string): string[] {
  return collectPracticeExercises(text, path).ids
}

function nameOf(declaration: ts.VariableDeclaration): string {
  return ts.isIdentifier(declaration.name) ? declaration.name.text : '(unnamed)'
}

function variableDeclarationsMatching(file: ts.SourceFile, predicate: (name: string) => boolean): ts.VariableDeclaration[] {
  const found: ts.VariableDeclaration[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && predicate(node.name.text)) found.push(node)
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found
}

/**
 * Extract the literal IDs from a verifier's `cases` or `exercises` array.
 * Practice verifiers for headers and project-engineering use explicit helper
 * calls instead of an array; their `expectPassMarker`/`expectRunFail` IDs are
 * parsed as a conservative AST fallback.
 */
export function collectVerifierDeclarations(
  text: string,
  kind: 'snippet' | 'practice',
  path: string,
): string[] {
  const file = sourceFile(path, text)
  const variableName = kind === 'snippet' ? 'cases' : 'exercises'
  const declarations = variableDeclarations(file, variableName)
  if (declarations.length > 1) fail(`${path} declares duplicate ${variableName} arrays`)
  if (declarations.length === 1) {
    const declaration = declarations[0]
    if (declaration === undefined) fail(`${path}: ${variableName} declaration disappeared`)
    const array = arrayInitializer(declaration, `${path}: ${variableName}`)
    const ids: string[] = []
    for (const [index, element] of array.elements.entries()) {
      const object = objectInitializer(element, `${path}: ${variableName}[${index}]`)
      const properties = objectProperties(object, `${path}: ${variableName}[${index}]`)
      const key = kind === 'snippet' ? 'name' : 'id'
      ids.push(literalString(requiredProperty(properties, key, `${path}: ${variableName}[${index}]`), `${path}: ${variableName}[${index}].${key}`))
    }
    if (ids.length === 0) fail(`${path}: ${variableName} must not be empty`)
    return uniqueIds(ids, `${path}: ${variableName}`)
  }

  if (kind !== 'practice') fail(`${path}: missing const cases array`)
  const ids: string[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && (node.expression.text === 'expectPassMarker' || node.expression.text === 'expectRunFail')) {
      const id = node.arguments[1]
      if (id === undefined) fail(`${path}: ${node.expression.text} call is missing its exercise ID`)
      ids.push(literalString(id, `${path}: ${node.expression.text} exercise ID`))
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  if (ids.length === 0) fail(`${path}: missing const exercises array and recognizable exercise declarations`)
  // The specialized verifiers call the same marker helper for solution,
  // starter, and wrong-fix passes. Keep the first declaration of each
  // exercise while preserving authored source order.
  return [...new Set(ids)]
}

function quizCode(quiz: Quiz): string | null {
  if ('code' in quiz && typeof quiz.code === 'string' && quiz.code.length > 0) return quiz.code
  return null
}

function levelInventory(levels: readonly LessonLevel[], level: 1 | 2 | 3 | 4): LevelInventory {
  const found = levels.find((candidate) => candidate.level === level)
  const quizzes = found?.quizzes ?? []
  const ids: string[] = []
  for (const [index, quiz] of quizzes.entries()) {
    if (quiz.id === undefined) fail(`lesson L${level} quiz ${index} is missing a stable @id`)
    ids.push(quiz.id)
  }
  return { level, quizCount: quizzes.length, quizIds: uniqueIds(ids, `lesson L${level} quiz IDs`) }
}

function lessonInventory(
  path: string,
  raw: string,
): { lesson: Lesson; levels: readonly [LevelInventory, LevelInventory, LevelInventory, LevelInventory]; quizCount: number; quizCppFenceCount: number; runnableQuizCppFenceCount: number; sourceLinkCount: number; sourceUrls: string[] } {
  const parsed = buildLesson(raw)
  const errors = parsed.issues.filter((issue) => issue.severity !== 'warning')
  if (parsed.lesson === null || errors.length > 0) {
    const detail = errors.map((issue) => `[${issue.rule}] ${issue.message}`).join('; ')
    fail(`${path}: invalid lesson${detail.length > 0 ? `: ${detail}` : ''}`)
  }
  const lesson = parsed.lesson
  if (lesson === null) fail(`${path}: parser returned no lesson`)
  if (path.split('/').at(-1) !== `${lesson.frontmatter.id}.md`) {
    fail(`${path}: lesson filename must equal ${lesson.frontmatter.id}.md`)
  }
  const levels = [1, 2, 3, 4].map((level) => levelInventory(lesson.levels, level as 1 | 2 | 3 | 4)) as [LevelInventory, LevelInventory, LevelInventory, LevelInventory]
  const quizzes = lesson.levels.flatMap((level) => level.quizzes)
  const sourceUrls: string[] = []
  for (const level of lesson.levels) {
    for (const section of level.sections) {
      for (const source of section.sources) sourceUrls.push(source.url)
    }
  }
  const coded = quizzes.map(quizCode).filter((code): code is string => code !== null)
  return {
    lesson,
    levels,
    quizCount: quizzes.length,
    quizCppFenceCount: coded.length,
    runnableQuizCppFenceCount: coded.filter((code) => code.includes('int main')).length,
    sourceLinkCount: sourceUrls.length,
    sourceUrls,
  }
}

function relativePosix(root: string, path: string): string {
  return relative(root, path).split('\\').join('/')
}

function diskExerciseIds(path: string): string[] {
  let entries
  try {
    entries = readdirSync(path, { withFileTypes: true })
  } catch (error: unknown) {
    const detail = error instanceof Error ? `: ${error.message}` : ''
    fail(`cannot read practice directory ${path}${detail}`)
  }
  return entries.filter((entry) => entry.isDirectory() && entry.name !== 'support').map((entry) => entry.name).sort()
}

function sameIds(expected: readonly string[], actual: readonly string[], context: string): void {
  const left = [...expected].sort()
  const right = [...actual].sort()
  if (left.length !== right.length || left.some((id, index) => id !== right[index])) {
    fail(`${context}: registry IDs [${left.join(', ')}] do not match disk IDs [${right.join(', ')}]`)
  }
}

function verifierPath(topic: string, kind: 'snippet' | 'practice'): string {
  const name = topic === 'reading-primer' ? 'primer' : topic
  return `scripts/verify-${name}-${kind === 'snippet' ? 'snippets' : 'practice'}.ts`
}

/** Collect every mechanical inventory fact from the current repository. */
export function collectCurriculumInventory(paths: InventoryPaths = {}): CurriculumInventory {
  const root = resolve(paths.rootDir ?? process.cwd())
  const registryFile = resolve(root, paths.registryFile ?? 'src/curriculum/registry.ts')
  const runtimeFile = resolve(root, paths.runtimeFile ?? 'src/curriculum/topic-runtime.ts')
  const lessonsDir = resolve(root, paths.lessonsDir ?? 'lessons')
  const practiceSourceDir = resolve(root, paths.practiceSourceDir ?? 'src/practice')
  const practiceDiskDir = resolve(root, paths.practiceDiskDir ?? 'practice')
  const scriptsDir = resolve(root, paths.scriptsDir ?? 'scripts')

  const registry = collectRegistryTopics(read(registryFile), relativePosix(root, registryFile))
  const runtime = collectRuntimePracticeDirectories(read(runtimeFile), relativePosix(root, runtimeFile))
  const lessonFiles = readdirSync(lessonsDir).filter((file) => file.endsWith('.md')).sort()
  const lessons = new Map<string, ReturnType<typeof lessonInventory>>()
  const orders = new Map<number, string>()
  for (const file of lessonFiles) {
    const path = join(lessonsDir, file)
    const item = lessonInventory(relativePosix(root, path), read(path))
    const slug = item.lesson.frontmatter.id
    if (lessons.has(slug)) fail(`duplicate lesson slug ${slug}`)
    if (orders.has(item.lesson.frontmatter.order)) fail(`duplicate lesson order ${item.lesson.frontmatter.order}`)
    lessons.set(slug, item)
    orders.set(item.lesson.frontmatter.order, slug)
  }
  if (lessons.size !== registry.length) fail(`registry has ${registry.length} topics but disk has ${lessons.size} lessons`)
  if (runtime.size !== registry.length) fail(`runtime has ${runtime.size} topics but registry has ${registry.length}`)

  const topics: TopicInventory[] = []
  const sourceUrls: string[] = []
  const seenUrls = new Set<string>()
  for (const topic of registry) {
    const parsed = lessons.get(topic.slug)
    if (parsed === undefined) fail(`registry topic ${topic.slug} has no lesson file`)
    if (parsed.lesson.frontmatter.order !== topic.order) fail(`registry/disk order mismatch for ${topic.slug}: registry ${topic.order}, lesson ${parsed.lesson.frontmatter.order}`)
    const runtimeTopic = runtime.get(topic.slug)
    if (runtimeTopic === undefined) fail(`registry topic ${topic.slug} has no TOPIC_RUNTIME entry`)
    const practiceSourceName = `${runtimeTopic.practiceDir}.ts`
    const practiceSourcePath = join(practiceSourceDir, practiceSourceName)
    const practiceInfo = collectPracticeExercises(read(practiceSourcePath), relativePosix(root, practiceSourcePath))
    if (practiceInfo.name !== runtimeTopic.exerciseArrayName) {
      fail(`${topic.slug} runtime exercises ${runtimeTopic.exerciseArrayName} do not match ${practiceSourceName}.${practiceInfo.name}`)
    }
    const practiceIds = practiceInfo.ids
    const diskPath = join(practiceDiskDir, runtimeTopic.practiceDir)
    const diskIds = diskExerciseIds(diskPath)
    sameIds(practiceIds, diskIds, `${topic.slug} practice`)

    const snippetRelative = verifierPath(topic.slug, 'snippet')
    const practiceRelative = verifierPath(topic.slug, 'practice')
    const snippetPath = join(root, snippetRelative)
    const practicePath = join(root, practiceRelative)
    const snippetText = read(snippetPath)
    const practiceText = read(practicePath)
    const snippetIds = collectVerifierDeclarations(snippetText, 'snippet', snippetRelative)
    const practiceVerifierIds = collectVerifierDeclarations(practiceText, 'practice', practiceRelative)
    sameIds(practiceIds, practiceVerifierIds, `${topic.slug} practice verifier`)

    for (const url of parsed.sourceUrls) {
      if (!seenUrls.has(url)) {
        seenUrls.add(url)
        sourceUrls.push(url)
      }
    }
    topics.push({
      order: topic.order,
      slug: topic.slug,
      title: topic.title,
      lessonTitle: parsed.lesson.frontmatter.title,
      lessonFile: relativePosix(root, join(lessonsDir, `${topic.slug}.md`)),
      levels: parsed.levels,
      quizCount: parsed.quizCount,
      quizCppFenceCount: parsed.quizCppFenceCount,
      runnableQuizCppFenceCount: parsed.runnableQuizCppFenceCount,
      sourceLinkCount: parsed.sourceLinkCount,
      sourceUrls: parsed.sourceUrls,
      practiceExerciseIds: practiceIds,
      snippetVerifier: { path: snippetRelative, declaredIds: snippetIds },
      practiceVerifier: { path: practiceRelative, declaredIds: practiceVerifierIds },
    })
  }

  for (const lesson of lessons.values()) {
    if (!registry.some((topic) => topic.slug === lesson.lesson.frontmatter.id)) {
      fail(`lesson ${lesson.lesson.frontmatter.id} is not present in the registry`)
    }
  }
  for (const slug of runtime.keys()) {
    if (!registry.some((topic) => topic.slug === slug)) fail(`runtime topic ${slug} is not present in the registry`)
  }

  return {
    topicCount: topics.length,
    lessonCount: lessons.size,
    quizCount: topics.reduce((total, topic) => total + topic.quizCount, 0),
    quizCppFenceCount: topics.reduce((total, topic) => total + topic.quizCppFenceCount, 0),
    runnableQuizCppFenceCount: topics.reduce((total, topic) => total + topic.runnableQuizCppFenceCount, 0),
    sourceLinkCount: topics.reduce((total, topic) => total + topic.sourceLinkCount, 0),
    uniqueSourceUrlCount: sourceUrls.length,
    practiceExerciseCount: topics.reduce((total, topic) => total + topic.practiceExerciseIds.length, 0),
    topics,
    sourceUrls,
  }
}

function escapeCell(value: string): string {
  return value.replaceAll('\\', '\\\\').replaceAll('|', '\\|').replaceAll('\n', '<br>')
}

function codeList(ids: readonly string[]): string {
  return ids.map((id) => `\`${escapeCell(id)}\``).join(', ')
}

function quizLevelCell(level: LevelInventory): string {
  return `L${level.level} (${level.quizCount}): ${codeList(level.quizIds) || '—'}`
}

function verifierCell(verifier: VerifierInventory, label: string): string {
  return `${label}: \`${escapeCell(verifier.path)}\`<br>declared: ${codeList(verifier.declaredIds)}`
}

/** Render only the generated block; all qualitative objective rows remain authored. */
export function renderCurriculumInventory(inventory: CurriculumInventory): string {
  const lines: string[] = [
    GENERATED_BEGIN,
    '## Generated curriculum inventory',
    '',
    'This block is generated from the registry, parsed lessons, runtime practice mapping, practice disk, and verifier declarations. Do not edit it by hand.',
    '',
    '| Metric | Count |',
    '| --- | ---: |',
    `| Topics | ${inventory.topicCount} |`,
    `| Lesson files | ${inventory.lessonCount} |`,
    `| Quizzes | ${inventory.quizCount} |`,
    `| Quiz \`cpp\` fences | ${inventory.quizCppFenceCount} |`,
    `| Runnable quiz \`cpp\` fences | ${inventory.runnableQuizCppFenceCount} |`,
    `| Source links | ${inventory.sourceLinkCount} |`,
    `| Unique source URLs | ${inventory.uniqueSourceUrlCount} |`,
    `| Practice exercises | ${inventory.practiceExerciseCount} |`,
    '',
    '### Per-topic inventory',
    '',
    '| Order | Slug | Title | Lesson | L1–L4 quiz IDs and counts | Quiz fences | Runnable | Source links | Practice exercise IDs | Verifiers and declared IDs |',
    '| ---: | --- | --- | --- | --- | ---: | ---: | ---: | --- | --- |',
  ]
  for (const topic of inventory.topics) {
    const levels = topic.levels.map(quizLevelCell).join('<br>')
    const verifiers = `${verifierCell(topic.snippetVerifier, 'snippet')}<br>${verifierCell(topic.practiceVerifier, 'practice')}`
    lines.push(`| ${String(topic.order).padStart(2, '0')} | \`${escapeCell(topic.slug)}\` | ${escapeCell(topic.title)}<br><small>lesson: ${escapeCell(topic.lessonTitle)}</small> | \`${escapeCell(topic.lessonFile)}\` | ${levels} | ${topic.quizCppFenceCount} | ${topic.runnableQuizCppFenceCount} | ${topic.sourceLinkCount} | ${codeList(topic.practiceExerciseIds)} | ${verifiers} |`)
  }
  lines.push('', '### Unique source URLs (first-seen order)', '')
  for (const [index, url] of inventory.sourceUrls.entries()) lines.push(`${index + 1}. ${url}`)
  lines.push('', GENERATED_END)
  return `${lines.join('\n')}\n`
}

/** Replace exactly one generated block and preserve all authored content. */
export function replaceGeneratedBlock(document: string, generatedBlock: string): string {
  const begin = [...document.matchAll(new RegExp(escapeRegExp(GENERATED_BEGIN), 'g'))]
  const end = [...document.matchAll(new RegExp(escapeRegExp(GENERATED_END), 'g'))]
  if (begin.length !== 1 || end.length !== 1) fail(`expected exactly one generated inventory marker pair; found ${begin.length} BEGIN and ${end.length} END markers`)
  const beginIndex = begin[0]?.index
  const endIndex = end[0]?.index
  if (beginIndex === undefined || endIndex === undefined || endIndex < beginIndex) fail('generated inventory markers are out of order')
  const endAfter = endIndex + GENERATED_END.length
  return `${document.slice(0, beginIndex)}${generatedBlock.trimEnd()}${document.slice(endAfter)}`.replace(/\r\n/g, '\n')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
