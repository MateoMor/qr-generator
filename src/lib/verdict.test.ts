import { describe, expect, it } from 'vitest'
import type { Warning } from './checks'
import { verdict } from './verdict'

const ok = (text = 'abc') => ({ ok: true, text })
const fail = { ok: false }
const risk: Warning = { code: 'low-contrast', severity: 'risk', message: 'Low contrast' }
const note: Warning = { code: 'transparent-bg', severity: 'note', message: 'Transparent' }

describe('verdict', () => {
  it('ok when both decode with matching text and no risk', () => {
    expect(verdict('abc', ok(), ok(), [])).toEqual({ level: 'ok', reasons: [] })
  })
  it('notes do not downgrade', () => {
    expect(verdict('abc', ok(), ok(), [note]).level).toBe('ok')
  })
  it('warn when a risk warning fires even if both decode', () => {
    const v = verdict('abc', ok(), ok(), [risk])
    expect(v.level).toBe('warn')
    expect(v.reasons).toContain('Low contrast')
  })
  it('warn when only one size decodes', () => {
    expect(verdict('abc', ok(), fail, []).level).toBe('warn')
    expect(verdict('abc', fail, ok(), []).level).toBe('warn')
    expect(verdict('abc', ok(), fail, []).reasons[0]).toMatch(/small/i)
    expect(verdict('abc', fail, ok(), []).reasons[0]).toMatch(/full/i)
  })
  it('fail when neither decodes', () => {
    const v = verdict('abc', fail, fail, [risk])
    expect(v.level).toBe('fail')
    expect(v.reasons).toContain('Low contrast')
  })
  it('fail when any decode returns different text', () => {
    expect(verdict('abc', ok('abd'), ok(), []).level).toBe('fail')
    expect(verdict('abc', fail, ok('zzz'), []).level).toBe('fail')
  })
})
