import { describe, expect, it } from 'vitest'
import type { Capacity } from './capacity'
import { contrastRatio, luminance, runChecks, SAFE_LOGO_SIZE } from './checks'
import { DEFAULT_STYLE, type Style } from './style'

const simple: Capacity = {
  ok: true,
  version: 2,
  modules: 25,
  bytes: 20,
  fill: 0.01,
  density: 'simple',
}
const codes = (style: Style, cap: Capacity = simple) => runChecks(style, cap).map((w) => w.code)

describe('color math', () => {
  it('luminance of black and white', () => {
    expect(luminance('#000000')).toBe(0)
    expect(luminance('#ffffff')).toBeCloseTo(1)
  })
  it('contrast ratio black on white is 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21)
  })
})

describe('runChecks', () => {
  it('default style has no warnings', () => {
    expect(codes(DEFAULT_STYLE)).toEqual([])
  })
  it('low contrast fires below 4:1', () => {
    expect(
      codes({ ...DEFAULT_STYLE, dots: { ...DEFAULT_STYLE.dots, color: '#999999' } }),
    ).toContain('low-contrast')
    expect(
      codes({ ...DEFAULT_STYLE, dots: { ...DEFAULT_STYLE.dots, color: '#555555' } }),
    ).not.toContain('low-contrast')
  })
  it('uses the worst gradient stop', () => {
    const style: Style = {
      ...DEFAULT_STYLE,
      dots: {
        type: 'square',
        color: '#000000',
        gradient: { type: 'linear', rotationDeg: 0, from: '#000000', to: '#dddddd' },
      },
    }
    expect(codes(style)).toContain('low-contrast')
  })
  it('checks explicit eye colors', () => {
    const style: Style = {
      ...DEFAULT_STYLE,
      corners: {
        square: { type: 'square', color: '#eeeeee' },
        dot: { type: 'square', color: null },
      },
    }
    expect(codes(style)).toContain('low-contrast')
  })
  it('inverted fires when dots are lighter than the background', () => {
    const style: Style = {
      ...DEFAULT_STYLE,
      dots: { ...DEFAULT_STYLE.dots, color: '#ffffff' },
      background: { color: '#000000', transparent: false },
    }
    expect(codes(style)).toContain('inverted')
    expect(codes(style)).not.toContain('low-contrast')
  })
  it('transparent background is a note, checked against white', () => {
    const w = runChecks(
      { ...DEFAULT_STYLE, background: { color: '#000000', transparent: true } },
      simple,
    )
    expect(w.map((x) => x.code)).toEqual(['transparent-bg'])
    expect(w[0].severity).toBe('note')
  })
  it('logo too large depends on EC level', () => {
    const logo = {
      src: 'x',
      kind: 'upload' as const,
      size: 0.28,
      margin: 0,
      hideBackgroundDots: true,
    }
    expect(codes({ ...DEFAULT_STYLE, logo })).toEqual([]) // auto -> H, safe 0.3
    expect(codes({ ...DEFAULT_STYLE, logo, ec: 'M' })).toContain('logo-too-large')
    expect(SAFE_LOGO_SIZE.H).toBe(0.3)
  })
  it('very dense codes warn', () => {
    expect(codes(DEFAULT_STYLE, { ...simple, version: 20, density: 'very dense' })).toContain(
      'too-dense',
    )
  })
  it('risk warnings have severity risk', () => {
    const w = runChecks(
      { ...DEFAULT_STYLE, dots: { ...DEFAULT_STYLE.dots, color: '#cccccc' } },
      simple,
    )
    expect(w[0].severity).toBe('risk')
    expect(w[0].message.length).toBeGreaterThan(0)
  })
})
