import { describe, expect, it } from 'vitest'
import { cleanNumber, encodePhone, isEmptyPhone } from './phone'

describe('phone', () => {
  it('cleans spaces, dashes, dots and parentheses, keeping a leading +', () => {
    expect(cleanNumber(' +57 (300) 123-45.67 ')).toBe('+573001234567')
    expect(cleanNumber('300+1')).toBe('3001')
  })
  it('builds a tel: URI', () => {
    expect(encodePhone({ number: '+57 300 123 4567' })).toBe('tel:+573001234567')
  })
  it('is empty without digits', () => {
    expect(isEmptyPhone({ number: ' - ' })).toBe(true)
    expect(encodePhone({ number: '' })).toBe('')
  })
})
