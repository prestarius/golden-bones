export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

export function readInteger(storage: StorageLike | null, key: string, fallback: number, min: number, max: number) {
  if (!storage) return fallback
  try {
    const raw = storage.getItem(key)
    if (raw === null) return fallback
    const value = Number(raw)
    return Number.isSafeInteger(value) && value >= min && value <= max ? value : fallback
  } catch {
    return fallback
  }
}

export function readBoolean(storage: StorageLike | null, key: string, fallback: boolean) {
  if (!storage) return fallback
  try {
    const value = storage.getItem(key)
    return value === 'true' ? true : value === 'false' ? false : fallback
  } catch {
    return fallback
  }
}

export function writeValue(storage: StorageLike | null, key: string, value: string | number | boolean) {
  if (!storage) return
  try { storage.setItem(key, String(value)) } catch { /* Ustawienia są opcjonalne. */ }
}
