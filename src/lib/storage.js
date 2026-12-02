export const STORAGE_KEY = 'serway-fisica-quiz-progress-v2'

export function getBrowserStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage
  } catch {
    // ignore
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage
  } catch {
    // ignore
  }
  return null
}

export function safeRead(storage = getBrowserStorage()) {
  if (!storage) return { data: null, error: null }
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return { data: null, error: null }
    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object' || data.schemaVersion !== 2) {
      return { data: null, error: 'unsupported schema version' }
    }
    return { data, error: null }
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : String(error) }
  }
}

export function safeWrite(storage = getBrowserStorage(), value) {
  if (!storage) return { ok: false, error: 'storage unavailable' }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(value))
    return { ok: true, error: null }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}
