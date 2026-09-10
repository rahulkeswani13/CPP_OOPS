// Progress = checkmarks in localStorage only. No accounts, no analytics.
// Schema version 1 — bump VERSION on breaking shape changes and migrate.
//
// Two kinds of checkmarks share one store:
// - section checkmarks (`done`): manual "Mark L# complete" toggles.
// - quiz answers (`quizzes`): auto-recorded `${slug}#L${n}#${i}` ids when a
//   quiz is first answered. Missing `quizzes` in stored data means {}.

import { useSyncExternalStore } from 'react'

export const VERSION = 1

const KEY = 'oop-progress-v1'

export interface ProgressState {
  version: number
  done: Record<string, boolean>
  quizzes: Record<string, boolean>
}

function empty(): ProgressState {
  return { version: VERSION, done: {}, quizzes: {} }
}

function asRecord(value: unknown): Record<string, boolean> {
  if (typeof value !== 'object' || value === null) return {}
  const out: Record<string, boolean> = {}
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v === true) out[k] = true
  }
  return out
}

function readStored(): ProgressState {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw === null) return empty()
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      (parsed as { version?: unknown }).version !== VERSION ||
      typeof (parsed as { done?: unknown }).done !== 'object' ||
      (parsed as { done?: unknown }).done === null
    ) {
      return empty()
    }
    const p = parsed as { done?: unknown; quizzes?: unknown }
    return { version: VERSION, done: asRecord(p.done), quizzes: asRecord(p.quizzes) }
  } catch {
    return empty()
  }
}

// Cached snapshot for the useSyncExternalStore subscription. Same-tab
// localStorage writes fire no events, so mutators update the cache and
// notify listeners directly; cross-tab writes resync via 'storage'.
let snapshot: ProgressState | null = null

function getSnapshot(): ProgressState {
  if (snapshot === null) snapshot = readStored()
  return snapshot
}

type Listener = () => void

const listeners = new Set<Listener>()

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function publish(next: ProgressState): ProgressState {
  snapshot = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage full/blocked: keep the in-memory snapshot so the UI stays live.
  }
  for (const listener of listeners) {
    try {
      listener()
    } catch {
      // One bad listener must not break the rest.
    }
  }
  return next
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === KEY) {
      snapshot = readStored()
      for (const listener of listeners) {
        try {
          listener()
        } catch {
          // Ignore listener errors on cross-tab sync.
        }
      }
    }
  })
}

export function loadProgress(): ProgressState {
  return getSnapshot()
}

/** Reactive subscription to the progress store; re-renders on any change. */
export function useQuizProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function isDone(id: string): boolean {
  return getSnapshot().done[id] === true
}

export function setDone(id: string, done: boolean): ProgressState {
  const state = getSnapshot()
  const nextDone = { ...state.done }
  if (done) {
    nextDone[id] = true
  } else {
    delete nextDone[id]
  }
  return publish({ version: VERSION, done: nextDone, quizzes: state.quizzes })
}

/** True when the quiz id was answered at least once (survives reload). */
export function isQuizAnswered(id: string): boolean {
  return getSnapshot().quizzes[id] === true
}

/** Record a first answer for a quiz id. Idempotent — repeat calls are no-ops. */
export function markQuizAnswered(id: string): ProgressState {
  const state = getSnapshot()
  if (state.quizzes[id] === true) return state
  return publish({
    version: VERSION,
    done: state.done,
    quizzes: { ...state.quizzes, [id]: true },
  })
}

/** Count how many of the given quiz ids are answered. */
export function countQuizAnswered(ids: readonly string[]): number {
  const quizzes = getSnapshot().quizzes
  let n = 0
  for (const id of ids) {
    if (quizzes[id] === true) n += 1
  }
  return n
}

/** Completion policy per topic slug. RAII, reading-primer, and control-flow
 *  use correct-only completion; every other topic stays attempt-based.
 *  Migrating another topic later is a one-line change to this table. */
export type CompletionPolicy = 'attempt' | 'correct'

const COMPLETION_POLICY: Record<string, CompletionPolicy> = {
  raii: 'correct',
  'reading-primer': 'correct',
  'control-flow': 'correct',
  functions: 'correct',
  headers: 'correct',
  'oop-thinking': 'correct',
  constructors: 'correct',
  containers: 'correct',
  algorithms: 'correct',
  exceptions: 'correct',
  'smart-pointers': 'correct',
  'copy-move': 'correct',
  'shared-ownership': 'correct',
  polymorphism: 'correct',
  operators: 'correct',
  'templates-concepts': 'correct',
  'const-safety': 'correct',
  'solid-patterns': 'correct',
  'project-engineering': 'correct',
  threads: 'correct',
}

export function policyForTopic(slug: string): CompletionPolicy {
  return COMPLETION_POLICY[slug] ?? 'attempt'
}

/** Namespace for RAII curriculum-v3 unit checkmarks. Historical RAII flags
 *  (`raii#L1…`, `raii@ownership-v2#…`) stay stored but are never counted. */
export const RAII_CURRICULUM_NS = 'raii@curriculum-v3'

/** Namespace for reading-primer curriculum-v1 unit checkmarks. Historical
 *  reading-primer flags (`reading-primer#L1…`) stay stored but are never
 *  counted, exactly like the RAII namespaces above. */
export const PRIMER_CURRICULUM_NS = 'reading-primer@curriculum-v1'

/** Namespace for control-flow curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const CONTROL_FLOW_CURRICULUM_NS = 'control-flow@curriculum-v1'

export function curriculumUnitId(page: string, unit: string): string {
  return `${RAII_CURRICULUM_NS}#${page}#${unit}`
}

/** Reading-primer curriculum unit checkmark in its own namespace. */
export function primerUnitId(page: string, unit: string): string {
  return `${PRIMER_CURRICULUM_NS}#${page}#${unit}`
}

/** Control-flow curriculum unit checkmark in its own namespace. */
export function controlFlowUnitId(page: string, unit: string): string {
  return `${CONTROL_FLOW_CURRICULUM_NS}#${page}#${unit}`
}

/** Namespace for functions curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const FUNCTIONS_CURRICULUM_NS = 'functions@curriculum-v1'

/** Namespace for headers curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const HEADERS_CURRICULUM_NS = 'headers@curriculum-v1'

/** Functions curriculum unit checkmark in its own namespace. */
export function functionsUnitId(page: string, unit: string): string {
  return `${FUNCTIONS_CURRICULUM_NS}#${page}#${unit}`
}

/** Headers curriculum unit checkmark in its own namespace. */
export function headersUnitId(page: string, unit: string): string {
  return `${HEADERS_CURRICULUM_NS}#${page}#${unit}`
}

/** Namespace for oop-thinking curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const OOP_THINKING_CURRICULUM_NS = 'oop-thinking@curriculum-v1'

/** Namespace for constructors curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const CONSTRUCTORS_CURRICULUM_NS = 'constructors@curriculum-v1'

/** Namespace for containers curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const CONTAINERS_CURRICULUM_NS = 'containers@curriculum-v1'

/** Namespace for algorithms curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const ALGORITHMS_CURRICULUM_NS = 'algorithms@curriculum-v1'

/** Namespace for exceptions curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const EXCEPTIONS_CURRICULUM_NS = 'exceptions@curriculum-v1'

/** Namespace for smart-pointers curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const SMART_POINTERS_CURRICULUM_NS = 'smart-pointers@curriculum-v1'

/** Namespace for copy-move curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const COPY_MOVE_CURRICULUM_NS = 'copy-move@curriculum-v1'

/** Namespace for shared-ownership curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const SHARED_OWNERSHIP_CURRICULUM_NS = 'shared-ownership@curriculum-v1'

/** Namespace for polymorphism curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const POLYMORPHISM_CURRICULUM_NS = 'polymorphism@curriculum-v1'

/** Namespace for operators curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const OPERATORS_CURRICULUM_NS = 'operators@curriculum-v1'

/** Namespace for templates-concepts curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const TEMPLATES_CONCEPTS_CURRICULUM_NS = 'templates-concepts@curriculum-v1'

/** Namespace for const-safety curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const CONST_SAFETY_CURRICULUM_NS = 'const-safety@curriculum-v1'

/** Namespace for solid-patterns curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const SOLID_PATTERNS_CURRICULUM_NS = 'solid-patterns@curriculum-v1'

/** Namespace for project-engineering curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const PROJECT_ENGINEERING_CURRICULUM_NS = 'project-engineering@curriculum-v1'

/** Namespace for threads curriculum-v1 unit checkmarks. Per-topic
 *  namespaces are never renamed so saved checkmarks survive. */
export const THREADS_CURRICULUM_NS = 'threads@curriculum-v1'

/** Oop-thinking curriculum unit checkmark in its own namespace. */
export function oopThinkingUnitId(page: string, unit: string): string {
  return `${OOP_THINKING_CURRICULUM_NS}#${page}#${unit}`
}

/** Constructors curriculum unit checkmark in its own namespace. */
export function constructorsUnitId(page: string, unit: string): string {
  return `${CONSTRUCTORS_CURRICULUM_NS}#${page}#${unit}`
}

/** Containers curriculum unit checkmark in its own namespace. */
export function containersUnitId(page: string, unit: string): string {
  return `${CONTAINERS_CURRICULUM_NS}#${page}#${unit}`
}

/** Algorithms curriculum unit checkmark in its own namespace. */
export function algorithmsUnitId(page: string, unit: string): string {
  return `${ALGORITHMS_CURRICULUM_NS}#${page}#${unit}`
}

/** Exceptions curriculum unit checkmark in its own namespace. */
export function exceptionsUnitId(page: string, unit: string): string {
  return `${EXCEPTIONS_CURRICULUM_NS}#${page}#${unit}`
}

/** Smart-pointers curriculum unit checkmark in its own namespace. */
export function smartPointersUnitId(page: string, unit: string): string {
  return `${SMART_POINTERS_CURRICULUM_NS}#${page}#${unit}`
}

/** Copy-move curriculum unit checkmark in its own namespace. */
export function copyMoveUnitId(page: string, unit: string): string {
  return `${COPY_MOVE_CURRICULUM_NS}#${page}#${unit}`
}

/** Shared-ownership curriculum unit checkmark in its own namespace. */
export function sharedOwnershipUnitId(page: string, unit: string): string {
  return `${SHARED_OWNERSHIP_CURRICULUM_NS}#${page}#${unit}`
}

/** Polymorphism curriculum unit checkmark in its own namespace. */
export function polymorphismUnitId(page: string, unit: string): string {
  return `${POLYMORPHISM_CURRICULUM_NS}#${page}#${unit}`
}

/** Operators curriculum unit checkmark in its own namespace. */
export function operatorsUnitId(page: string, unit: string): string {
  return `${OPERATORS_CURRICULUM_NS}#${page}#${unit}`
}

/** Templates-concepts curriculum unit checkmark in its own namespace. */
export function templatesConceptsUnitId(page: string, unit: string): string {
  return `${TEMPLATES_CONCEPTS_CURRICULUM_NS}#${page}#${unit}`
}

/** Const-safety curriculum unit checkmark in its own namespace. */
export function constSafetyUnitId(page: string, unit: string): string {
  return `${CONST_SAFETY_CURRICULUM_NS}#${page}#${unit}`
}

/** Solid-patterns curriculum unit checkmark in its own namespace. */
export function solidPatternsUnitId(page: string, unit: string): string {
  return `${SOLID_PATTERNS_CURRICULUM_NS}#${page}#${unit}`
}

/** Project-engineering curriculum unit checkmark in its own namespace. */
export function projectEngineeringUnitId(page: string, unit: string): string {
  return `${PROJECT_ENGINEERING_CURRICULUM_NS}#${page}#${unit}`
}

/** Threads curriculum unit checkmark in its own namespace. */
export function threadsUnitId(page: string, unit: string): string {
  return `${THREADS_CURRICULUM_NS}#${page}#${unit}`
}

/** Correct-only unit checkmark. Idempotent — repeat correct submissions are
 *  no-ops, so duplicate submissions cannot inflate progress. Practice uses
 *  the `done` flag so its confirmation can be unchecked. */
export function setUnitDone(id: string, done: boolean): ProgressState {
  return setDone(id, done)
}

export function isUnitDone(id: string): boolean {
  return isDone(id)
}

/** Count how many of the given unit ids are complete. */
export function countUnitsDone(ids: readonly string[]): number {
  const done = getSnapshot().done
  let n = 0
  for (const id of ids) {
    if (done[id] === true) n += 1
  }
  return n
}

export function clearProgress(): void {
  publish(empty())
}
