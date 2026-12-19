import { describe, expect, it } from 'vitest'
import { encodeEmail, isEmptyEmail } from './email'

describe('encodeEmail', () => {
  it('builds a mailto with subject and body', () => {
    expect(encodeEmail({ to: 'a@b.co', subject: 'Hi there', body: 'Line1\nLine2' })).toBe(
      'mailto:a@b.co?subject=Hi%20there&body=Line1%0D%0ALine2',
    )
  })
  it('omits empty query parts', () => {
    expect(encodeEmail({ to: 'a@b.co', subject: '', body: '' })).toBe('mailto:a@b.co')
    expect(encodeEmail({ to: 'a@b.co', subject: '', body: 'x' })).toBe('mailto:a@b.co?body=x')
  })
  it('is empty without a recipient', () => {
    expect(isEmptyEmail({ to: ' ', subject: 's', body: '' })).toBe(true)
    expect(encodeEmail({ to: '', subject: 's', body: '' })).toBe('')
  })
})
