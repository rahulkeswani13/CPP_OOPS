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

export function clearProgress(): void {
  publish(empty())
}
