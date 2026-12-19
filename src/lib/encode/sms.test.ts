import { describe, expect, it } from 'vitest'
import { encodeSms, isEmptySms } from './sms'

describe('encodeSms', () => {
  it('builds SMSTO with cleaned number and message', () => {
    expect(encodeSms({ number: '+57 300-123-4567', message: 'Hello' })).toBe(
      'SMSTO:+573001234567:Hello',
    )
  })
  it('works without a message', () => {
    expect(encodeSms({ number: '123', message: '' })).toBe('SMSTO:123:')
  })
  it('is empty without a number', () => {
    expect(isEmptySms({ number: '', message: 'hi' })).toBe(true)
    expect(encodeSms({ number: '', message: 'hi' })).toBe('')
  })
})
