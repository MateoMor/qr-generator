import { beforeEach, describe, expect, it } from 'vitest'
import { createStorage, KEYS } from './storage'
import { DEFAULT_STYLE, type Style } from './style'

class MemoryStorage implements Storage {
  map = new Map<string, string>()
  get length() {
    return this.map.size
  }
  clear() {
    this.map.clear()
  }
  getItem(k: string) {
    return this.map.get(k) ?? null
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null
  }
  removeItem(k: string) {
    this.map.delete(k)
  }
  setItem(k: string, v: string) {
    this.map.set(k, v)
  }
}

class ThrowingStorage extends MemoryStorage {
  setItem(): void {
    throw new Error('QuotaExceeded')
  }
  getItem(): string | null {
    throw new Error('SecurityError')
  }
}

const red: Style = { ...DEFAULT_STYLE, dots: { ...DEFAULT_STYLE.dots, color: '#ff0000' } }

describe('storage', () => {
  let mem: MemoryStorage
  beforeEach(() => {
    mem = new MemoryStorage()
  })

  it('round-trips the last style and type', () => {
    const s = createStorage(mem)
    expect(s.saveLastStyle(red)).toBe(true)
    expect(s.saveLastType('wifi')).toBe(true)
    expect(s.loadLastStyle()).toEqual(red)
    expect(s.loadLastType()).toBe('wifi')
  })

  it('falls back to defaults on missing or corrupt data', () => {
    const s = createStorage(mem)
    expect(s.loadLastStyle()).toEqual(DEFAULT_STYLE)
    expect(s.loadLastType()).toBe('url')
    mem.setItem(KEYS.lastStyle, '{not json')
    mem.setItem(KEYS.lastType, '"banana"')
    expect(s.loadLastStyle()).toEqual(DEFAULT_STYLE)
    expect(s.loadLastType()).toBe('url')
  })

  it('ignores styles from an unknown schema version', () => {
    mem.setItem(KEYS.lastStyle, JSON.stringify({ ...red, schemaVersion: 99 }))
    expect(createStorage(mem).loadLastStyle()).toEqual(DEFAULT_STYLE)
  })

  it('fills in fields missing from an older saved style', () => {
    const partial: Record<string, unknown> = { ...red }
    delete partial.quietZoneModules
    mem.setItem(KEYS.lastStyle, JSON.stringify(partial))
    expect(createStorage(mem).loadLastStyle().quietZoneModules).toBe(DEFAULT_STYLE.quietZoneModules)
  })

  it('manages saved styles', () => {
    const s = createStorage(mem)
    expect(s.listSaved()).toEqual([])
    expect(s.saveNamed('Brand', red)).toBe(true)
    expect(s.saveNamed('Plain', DEFAULT_STYLE)).toBe(true)
    expect(s.listSaved().map((x) => x.name)).toEqual(['Brand', 'Plain'])

    // same name replaces
    s.saveNamed('Brand', DEFAULT_STYLE)
    expect(s.listSaved()).toHaveLength(2)
    expect(s.listSaved()[0].style).toEqual(DEFAULT_STYLE)

    const id = s.listSaved()[1].id
    s.renameSaved(id, 'Mono')
    expect(s.listSaved()[1].name).toBe('Mono')
    s.removeSaved(id)
    expect(s.listSaved().map((x) => x.name)).toEqual(['Brand'])
  })

  it('survives storage that throws', () => {
    const s = createStorage(new ThrowingStorage())
    expect(s.saveLastStyle(red)).toBe(false)
    expect(s.saveNamed('x', red)).toBe(false)
    expect(s.loadLastStyle()).toEqual(DEFAULT_STYLE)
    expect(s.listSaved()).toEqual([])
  })

  it('works with no storage at all', () => {
    const s = createStorage(null)
    expect(s.saveLastStyle(red)).toBe(false)
    expect(s.loadLastStyle()).toEqual(DEFAULT_STYLE)
  })

  it('only ever writes its own keys', () => {
    const s = createStorage(mem)
    s.saveLastStyle(red)
    s.saveLastType('url')
    s.saveNamed('a', red)
    expect([...mem.map.keys()].sort()).toEqual([KEYS.lastStyle, KEYS.lastType, KEYS.saved].sort())
  })
})
