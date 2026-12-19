import { describe, expect, it } from 'vitest'
import { measure, toQrData, utf8Length } from './capacity'

describe('toQrData', () => {
  it('leaves ASCII untouched', () => {
    expect(toQrData('https://a.co')).toBe('https://a.co')
  })
  it('turns non-ASCII into one char per UTF-8 byte', () => {
    const out = toQrData('é🌎')
    expect(out.length).toBe(2 + 4)
    expect([...out].map((c) => c.charCodeAt(0))).toEqual([0xc3, 0xa9, 0xf0, 0x9f, 0x8c, 0x8e])
  })
})

describe('utf8Length', () => {
  it('counts UTF-8 bytes', () => {
    expect(utf8Length('abc')).toBe(3)
    expect(utf8Length('é')).toBe(2)
    expect(utf8Length('🌎')).toBe(4)
  })
})

describe('measure', () => {
  it('a short URL is a small, simple code', () => {
    const c = measure('https://example.com', 'M')
    expect(c.ok).toBe(true)
    if (!c.ok) return
    expect(c.version).toBeGreaterThanOrEqual(1)
    expect(c.version).toBeLessThanOrEqual(3)
    expect(c.modules).toBe(c.version * 4 + 17)
    expect(c.density).toBe('simple')
    expect(c.bytes).toBe(19)
  })
  it('needs a higher version at H than at L for the same data', () => {
    const data = 'x'.repeat(200)
    const l = measure(data, 'L')
    const h = measure(data, 'H')
    if (!l.ok || !h.ok) throw new Error('should fit')
    expect(h.version).toBeGreaterThan(l.version)
  })
  it('reports too-long past the maximum', () => {
    const c = measure('x'.repeat(3000), 'L')
    expect(c).toEqual({ ok: false, bytes: 3000, reason: 'too-long' })
    expect(measure('x'.repeat(1300), 'H').ok).toBe(false)
  })
  it('fill is relative to the version-40 byte capacity', () => {
    const c = measure('x'.repeat(1273), 'H')
    if (!c.ok) throw new Error('should fit')
    expect(c.fill).toBeCloseTo(1, 2)
    expect(c.version).toBe(40)
    expect(c.density).toBe('very dense')
  })
  it('classifies density by version', () => {
    const mid = measure('x'.repeat(250), 'M')
    if (!mid.ok) throw new Error('should fit')
    expect(mid.density).toBe('dense')
  })
  it('counts multibyte characters as UTF-8 bytes', () => {
    const c = measure('🌎🌎', 'M')
    if (!c.ok) throw new Error('should fit')
    expect(c.bytes).toBe(8)
  })
  it('treats empty data as zero bytes, version 1', () => {
    const c = measure('', 'M')
    if (!c.ok) throw new Error('should fit')
    expect(c.bytes).toBe(0)
    expect(c.version).toBe(1)
  })
})
