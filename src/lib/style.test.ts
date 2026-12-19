import { describe, expect, it } from 'vitest'
import {
  DEFAULT_STYLE,
  quietZoneMarginPx,
  resolveEcLevel,
  toQrCodeStylingOptions,
  type Style,
} from './style'

const withLogo: Style = {
  ...DEFAULT_STYLE,
  logo: {
    src: 'data:image/png;base64,AAA',
    kind: 'upload',
    size: 0.3,
    margin: 4,
    hideBackgroundDots: true,
  },
}

describe('resolveEcLevel', () => {
  it('auto is M without a logo and H with one', () => {
    expect(resolveEcLevel(DEFAULT_STYLE)).toBe('M')
    expect(resolveEcLevel(withLogo)).toBe('H')
  })
  it('manual levels win', () => {
    expect(resolveEcLevel({ ...DEFAULT_STYLE, ec: 'Q' })).toBe('Q')
    expect(resolveEcLevel({ ...withLogo, ec: 'L' })).toBe('L')
  })
})

describe('quietZoneMarginPx', () => {
  it('gives q modules of margin per side', () => {
    // 21 modules + 2*4 quiet = 29 modules over 1000px -> 4 modules = 137.9px
    expect(quietZoneMarginPx(1000, 21, 4)).toBe(138)
  })
  it('is zero for zero quiet zone', () => {
    expect(quietZoneMarginPx(1000, 21, 0)).toBe(0)
  })
})

describe('toQrCodeStylingOptions', () => {
  it('maps the default style', () => {
    const o = toQrCodeStylingOptions(DEFAULT_STYLE, 'hello', 500, 21)
    expect(o.width).toBe(500)
    expect(o.height).toBe(500)
    expect(o.data).toBe('hello')
    expect(o.qrOptions?.errorCorrectionLevel).toBe('M')
    expect(o.dotsOptions).toMatchObject({ type: 'square', color: '#000000' })
    expect(o.dotsOptions?.gradient).toBeUndefined()
    expect(o.backgroundOptions?.color).toBe('#ffffff')
    expect(o.image).toBeUndefined()
    expect(o.margin).toBe(quietZoneMarginPx(500, 21, 4))
  })
  it('pre-encodes non-ASCII data to UTF-8 bytes', () => {
    const o = toQrCodeStylingOptions(DEFAULT_STYLE, 'é', 500, 21)
    expect(o.data).toBe('Ã©')
  })
  it('corner colors inherit dot color and gradient when null', () => {
    const style: Style = {
      ...DEFAULT_STYLE,
      dots: {
        type: 'rounded',
        color: '#112233',
        gradient: { type: 'linear', rotationDeg: 90, from: '#ff0000', to: '#0000ff' },
      },
    }
    const o = toQrCodeStylingOptions(style, 'x', 300, 21)
    const g = {
      type: 'linear',
      rotation: Math.PI / 2,
      colorStops: [
        { offset: 0, color: '#ff0000' },
        { offset: 1, color: '#0000ff' },
      ],
    }
    expect(o.dotsOptions?.gradient).toEqual(g)
    expect(o.cornersSquareOptions).toMatchObject({ color: '#112233', gradient: g })
    expect(o.cornersDotOptions).toMatchObject({ color: '#112233', gradient: g })
  })
  it('explicit corner colors drop the gradient', () => {
    const style: Style = {
      ...DEFAULT_STYLE,
      corners: {
        square: { type: 'extra-rounded', color: '#ff0000' },
        dot: { type: 'dot', color: '#00ff00' },
      },
    }
    const o = toQrCodeStylingOptions(style, 'x', 300, 21)
    expect(o.cornersSquareOptions).toEqual({ type: 'extra-rounded', color: '#ff0000' })
    expect(o.cornersDotOptions).toEqual({ type: 'dot', color: '#00ff00' })
  })
  it('transparent background', () => {
    const o = toQrCodeStylingOptions(
      { ...DEFAULT_STYLE, background: { color: '#ffffff', transparent: true } },
      'x',
      300,
      21,
    )
    expect(o.backgroundOptions?.color).toBe('rgba(0,0,0,0)')
  })
  it('logo maps to image options and H level', () => {
    const o = toQrCodeStylingOptions(withLogo, 'x', 300, 21)
    expect(o.image).toBe(withLogo.logo!.src)
    expect(o.imageOptions).toMatchObject({
      imageSize: 0.3,
      margin: 4,
      hideBackgroundDots: true,
      saveAsBlob: true,
    })
    expect(o.qrOptions?.errorCorrectionLevel).toBe('H')
  })
})
