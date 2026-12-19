import { describe, expect, it } from 'vitest'
import { ICONS, iconById, iconDataUrl, iconSvg } from './index'

describe('icons', () => {
  it('has 14 icons with unique ids and non-empty glyphs', () => {
    expect(ICONS).toHaveLength(14)
    expect(new Set(ICONS.map((i) => i.id)).size).toBe(14)
    for (const i of ICONS) expect(i.inner).toMatch(/<(path|circle|rect|line|polyline)/)
  })
  it('brand icons use their brand color, generic ones the tint', () => {
    expect(iconSvg(iconById('whatsapp')!, '#123456')).toContain('fill="#25D366"')
    expect(iconSvg(iconById('wifi')!, '#123456')).toContain('fill="#123456"')
  })
  it('lucide inner markup has no nested <svg>', () => {
    expect(iconById('wifi')!.inner).not.toContain('<svg')
  })
  it('builds a base64 SVG data URL', () => {
    expect(iconDataUrl(iconById('link')!, '#000000')).toMatch(/^data:image\/svg\+xml;base64,/)
  })
})
