import { describe, expect, it } from 'vitest'
import { encodeText, isEmptyText } from './text'

describe('encodeText', () => {
  it('passes text through unchanged', () => {
    expect(encodeText({ text: 'Hola\nmundo 🌎 ' })).toBe('Hola\nmundo 🌎 ')
  })
  it('detects empty', () => {
    expect(isEmptyText({ text: '' })).toBe(true)
    expect(isEmptyText({ text: '  \n' })).toBe(true)
    expect(isEmptyText({ text: 'x' })).toBe(false)
  })
})
