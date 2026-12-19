import { describe, expect, it } from 'vitest'
import { CONTENT_TYPES, defaultFields, encode, isEmpty } from './index'

describe('encode dispatcher', () => {
  it('has defaults for every type, all empty', () => {
    for (const t of CONTENT_TYPES) {
      expect(isEmpty(t, defaultFields[t])).toBe(true)
      expect(encode(t, defaultFields[t])).toBe('')
    }
  })
  it('dispatches by type', () => {
    expect(encode('url', { url: 'a.co' })).toBe('https://a.co')
    expect(encode('phone', { number: '1 2' })).toBe('tel:12')
  })
})
