// Practice-lab drafts = per-exercise editor text in localStorage only.
// Schema version 1 — mirrors src/progress.ts: defensive reads that reset on
// shape mismatch, and writes that degrade silently when storage is blocked.
// Progress stays untouched: drafts live under their own key.

export const LAB_DRAFTS_VERSION = 1

const KEY = 'oop-lab-v1'

interface DraftState {
  version: number
  drafts: Record<string, string>
}

/** Stable storage key for one edited file: `<topic>/<exercise>/<filePath>`. */
export function draftKey(topic: string, exercise: string, filePath: string): string {
  return `${topic}/${exercise}/${filePath}`
}

function empty(): DraftState {
  return { version: LAB_DRAFTS_VERSION, drafts: {} }
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage
  } catch {
    return null
  }
}

function readState(): DraftState {
  const storage = getStorage()
  if (storage === null) return empty()
  try {
    const raw = storage.getItem(KEY)
    if (raw === null) return empty()
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      (parsed as { version?: unknown }).version !== LAB_DRAFTS_VERSION ||
      typeof (parsed as { drafts?: unknown }).drafts !== 'object' ||
      (parsed as { drafts?: unknown }).drafts === null
    ) {
      return empty()
    }
    const drafts: Record<string, string> = {}
    for (const [key, value] of Object.entries((parsed as { drafts: Record<string, unknown> }).drafts)) {
      if (typeof value === 'string') drafts[key] = value
    }
    return { version: LAB_DRAFTS_VERSION, drafts }
  } catch {
    return empty()
  }
}

function writeState(state: DraftState): void {
  const storage = getStorage()
  if (storage === null) return
  try {
    storage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full/blocked: drafts degrade to session-only; never block a run.
  }
}

/** The saved draft for one file, or null when none was ever saved. */
export function loadDraft(topic: string, exercise: string, filePath: string): string | null {
  return readState().drafts[draftKey(topic, exercise, filePath)] ?? null
}

export function saveDraft(topic: string, exercise: string, filePath: string, content: string): void {
  const state = readState()
  state.drafts[draftKey(topic, exercise, filePath)] = content
  writeState(state)
}

/** Remove every saved draft belonging to one exercise (its files only). */
export function clearDrafts(topic: string, exercise: string): void {
  const state = readState()
  const prefix = `${topic}/${exercise}/`
  let changed = false
  for (const key of Object.keys(state.drafts)) {
    if (key.startsWith(prefix)) {
      delete state.drafts[key]
      changed = true
    }
  }
  if (changed) writeState(state)
}
