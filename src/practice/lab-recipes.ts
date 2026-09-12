// Practice-lab recipes: pure data mapping every exercise to the exact files
// the dev-only runner writes, compiles, and runs. No DOM or node imports —
// importable by the client, the dev server, scripts, and tests alike.

/** One exercise's lab recipe. Keyed as `<practiceDir>/<exerciseDir>`. */
export interface LabRecipe {
  /** practice/-relative paths written into the temp tree; the exact set the client sends. */
  readonly files: readonly string[]
  /** Subset compiled + linked together, order preserved. */
  readonly compile: readonly string[]
  /** Files the learner may edit (defaults to compile). */
  readonly editable?: readonly string[]
  /** Extra compiler flags appended after -std=c++20 -Wall -Wextra -Wpedantic. */
  readonly flags?: readonly string[]
  /** Run timeout override in ms (default 5000, cap 15000). */
  readonly runTimeoutMs?: number
}

/** Key used by overrides, the run API, and disabled-set lookups. */
export function recipeKey(practiceDir: string, exerciseDir: string): string {
  return `${practiceDir}/${exerciseDir}`
}

/** Single-file default: the starter is written, compiled, and editable. */
export function defaultRecipe(practiceDir: string, exerciseDir: string): LabRecipe {
  const starter = `practice/${practiceDir}/${exerciseDir}/starter.cpp`
  return { files: [starter], compile: [starter] }
}

const RAII_SUPPORT_FILES: readonly string[] = [
  'practice/raii/support/checks.hpp',
  'practice/raii/support/fake_resource.hpp',
]

/** RAII starters include `../support/…`; the READMEs pass -I practice/raii/support. */
function raiiRecipe(exerciseDir: string): LabRecipe {
  const starter = `practice/raii/${exerciseDir}/starter.cpp`
  return {
    files: [starter, ...RAII_SUPPORT_FILES],
    compile: [starter],
    flags: ['-I', 'practice/raii/support'],
  }
}

/** Multi-file headers exercises: every file ships, editable by the learner. */
function headersRecipe(
  exerciseDir: string,
  files: readonly string[],
  compile: readonly string[],
): LabRecipe {
  const at = (name: string): string => `practice/headers/${exerciseDir}/${name}`
  return { files: files.map(at), compile: compile.map(at), editable: files.map(at) }
}

function threadsRecipe(exerciseDir: string): LabRecipe {
  return { ...defaultRecipe('threads', exerciseDir), flags: ['-pthread'] }
}

/** The only non-default recipes — every path verified against disk by validate:lab-recipes. */
export const LAB_OVERRIDES: Readonly<Record<string, LabRecipe>> = {
  'raii/guard-basics': raiiRecipe('guard-basics'),
  'raii/acquire-fail': raiiRecipe('acquire-fail'),
  'raii/duplicate-release': raiiRecipe('duplicate-release'),
  'raii/shared-cycle': raiiRecipe('shared-cycle'),
  'headers/split-project': headersRecipe(
    'split-project',
    ['calc.hpp', 'calc.cpp', 'starter.cpp'],
    ['calc.cpp', 'starter.cpp'],
  ),
  // Unlike split-project, the starter here is documented to compile and then
  // FAIL AT LINK (parcels::fee_for is declared through the header and called,
  // but this unit never defines it). Joining calc.cpp would supply the
  // definition and mask the exercise's whole defect, so the lab mirrors the
  // README's starter flow: compile the starter alone and show the linker's
  // undefined-symbol diagnostics. The repaired path is editing the starter
  // (tabs expose calc.hpp and calc.cpp for reference) — see verify-headers.
  'headers/link-error': headersRecipe(
    'link-error',
    ['calc.hpp', 'calc.cpp', 'starter.cpp'],
    ['starter.cpp'],
  ),
  'headers/guard-namespace': headersRecipe(
    'guard-namespace',
    ['parcels.hpp', 'rates.hpp', 'shop.hpp', 'shop_rates.hpp', 'parcels.cpp', 'rates.cpp', 'starter.cpp'],
    ['parcels.cpp', 'rates.cpp', 'starter.cpp'],
  ),
  'project-engineering/change-request': {
    files: [
      'practice/project-engineering/change-request/catalog.hpp',
      'practice/project-engineering/change-request/catalog.cpp',
      'practice/project-engineering/change-request/starter.cpp',
    ],
    compile: [
      'practice/project-engineering/change-request/catalog.cpp',
      'practice/project-engineering/change-request/starter.cpp',
    ],
    editable: ['practice/project-engineering/change-request/starter.cpp'],
  },
  'project-engineering/debug-trace': {
    ...defaultRecipe('project-engineering', 'debug-trace'),
    flags: ['-g'],
  },
  'project-engineering/sanitizer-sweep': {
    ...defaultRecipe('project-engineering', 'sanitizer-sweep'),
    flags: ['-fsanitize=address,undefined'],
  },
  'threads/partition-join': threadsRecipe('partition-join'),
  'threads/locked-total': threadsRecipe('locked-total'),
  'threads/ordering-proof': threadsRecipe('ordering-proof'),
  'threads/report': threadsRecipe('report'),
}

/** Creation-based exercise: needs new files and cmake, so no lab (see its card note). */
export const LAB_DISABLED: ReadonlySet<string> = new Set(['project-engineering/cmake-build'])

/** The recipe for one exercise, or null when the lab cannot run it. */
export function labRecipeFor(practiceDir: string, exerciseDir: string): LabRecipe | null {
  const key = recipeKey(practiceDir, exerciseDir)
  if (LAB_DISABLED.has(key)) return null
  return LAB_OVERRIDES[key] ?? defaultRecipe(practiceDir, exerciseDir)
}

/** Cards whose rubric keeps one step in the terminal (change-request,
 *  debug-trace, repair-shop; cmake-build is disabled entirely). */
export const LAB_TERMINAL_NOTES: Readonly<Record<string, string>> = {
  'project-engineering/change-request':
    'The clean-rebuild step below runs in your terminal — the lab covers compile and run.',
  'project-engineering/debug-trace':
    'The debugger step below runs in your terminal — the lab covers compile and run.',
  'primer/repair-shop':
    'The debugger step below runs in your terminal — the lab covers compile and run.',
}

export function labTerminalNote(practiceDir: string, exerciseDir: string): string | null {
  return LAB_TERMINAL_NOTES[recipeKey(practiceDir, exerciseDir)] ?? null
}
