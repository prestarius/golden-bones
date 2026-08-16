import { describe, expect, it } from 'vitest'
import { readBoolean, readInteger, writeValue, type StorageLike } from './storage'

describe('bezpieczna pamięć ustawień', () => {
  it('waliduje liczby i brak wartości', () => {
    const values = new Map<string, string>([['good', '42'], ['bad', 'kot'], ['large', '99']])
    const storage: StorageLike = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => { values.set(key, value) } }
    expect(readInteger(storage, 'good', 0, 0, 50)).toBe(42)
    expect(readInteger(storage, 'bad', 7, 0, 50)).toBe(7)
    expect(readInteger(storage, 'large', 7, 0, 50)).toBe(7)
    expect(readInteger(storage, 'missing', 7, 0, 50)).toBe(7)
  })

  it('działa mimo niedostępnego storage', () => {
    const throwing: StorageLike = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    expect(readInteger(throwing, 'score', 3, 0, 10)).toBe(3)
    expect(readBoolean(throwing, 'sound', true)).toBe(true)
    expect(() => writeValue(throwing, 'sound', false)).not.toThrow()
  })
})
