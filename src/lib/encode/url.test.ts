import { describe, expect, it } from 'vitest'
import { encodeUrl, isEmptyUrl } from './url'

describe('encodeUrl', () => {
  it('adds https:// when there is no scheme', () => {
    expect(encodeUrl({ url: 'example.com' })).toBe('https://example.com')
  })
  it('keeps existing http/https and other schemes', () => {
    expect(encodeUrl({ url: 'http://a.co' })).toBe('http://a.co')
    expect(encodeUrl({ url: 'https://a.co/x?y=1' })).toBe('https://a.co/x?y=1')
    expect(encodeUrl({ url: 'ftp://files.co' })).toBe('ftp://files.co')
    expect(encodeUrl({ url: 'mailto:a@b.co' })).toBe('mailto:a@b.co')
  })
  it('trims whitespace', () => {
    expect(encodeUrl({ url: '  example.com/a  ' })).toBe('https://example.com/a')
  })
  it('is empty for blank input', () => {
    expect(encodeUrl({ url: '   ' })).toBe('')
    expect(isEmptyUrl({ url: ' ' })).toBe(true)
    expect(isEmptyUrl({ url: 'a.co' })).toBe(false)
  })
})
