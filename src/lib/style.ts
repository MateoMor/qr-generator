import type { Options } from 'qr-code-styling'
import { toQrData, type EcLevel } from './capacity'

export type DotType = 'square' | 'dots' | 'rounded' | 'extra-rounded' | 'classy' | 'classy-rounded'
export type CornerSquareType = 'square' | 'dot' | 'extra-rounded'
export type CornerDotType = 'square' | 'dot'

export const DOT_TYPES: DotType[] = [
  'square',
  'dots',
  'rounded',
  'extra-rounded',
  'classy',
  'classy-rounded',
]
export const CORNER_SQUARE_TYPES: CornerSquareType[] = ['square', 'dot', 'extra-rounded']
export const CORNER_DOT_TYPES: CornerDotType[] = ['square', 'dot']

export type GradientSpec = {
  type: 'linear' | 'radial'
  rotationDeg: number
  from: string
  to: string
}

export type Logo = {
  src: string
  kind: 'upload' | 'icon'
  iconId?: string
  /** qr-code-styling imageSize coefficient, 0.1–0.5 */
  size: number
  margin: number
  hideBackgroundDots: boolean
}

export type Style = {
  dots: { type: DotType; color: string; gradient: GradientSpec | null }
  corners: {
    /** null color = same as dots */
    square: { type: CornerSquareType; color: string | null }
    dot: { type: CornerDotType; color: string | null }
  }
  background: { color: string; transparent: boolean }
  logo: Logo | null
  quietZoneModules: number
  ec: 'auto' | EcLevel
  schemaVersion: 1
}

export const DEFAULT_STYLE: Style = {
  dots: { type: 'square', color: '#000000', gradient: null },
  corners: { square: { type: 'square', color: null }, dot: { type: 'square', color: null } },
  background: { color: '#ffffff', transparent: false },
  logo: null,
  quietZoneModules: 4,
  ec: 'auto',
  schemaVersion: 1,
}

export const LOGO_DEFAULTS = { size: 0.3, margin: 4, hideBackgroundDots: true }

export function resolveEcLevel(style: Style): EcLevel {
  if (style.ec !== 'auto') return style.ec
  return style.logo ? 'H' : 'M'
}

/** Pixel margin per side so the quiet zone is `q` modules wide. */
export function quietZoneMarginPx(sizePx: number, modules: number, q: number): number {
  if (q <= 0) return 0
  return Math.round((sizePx * q) / (modules + 2 * q))
}

function toGradient(g: GradientSpec) {
  return {
    type: g.type,
    rotation: (g.rotationDeg * Math.PI) / 180,
    colorStops: [
      { offset: 0, color: g.from },
      { offset: 1, color: g.to },
    ],
  }
}

export function toQrCodeStylingOptions(
  style: Style,
  text: string,
  sizePx: number,
  modules: number,
): Options {
  const dotGradient = style.dots.gradient ? toGradient(style.dots.gradient) : undefined
  const corner = <T extends string>(type: T, color: string | null) =>
    color === null
      ? { type, color: style.dots.color, ...(dotGradient ? { gradient: dotGradient } : {}) }
      : { type, color }

  return {
    type: 'svg',
    width: sizePx,
    height: sizePx,
    margin: quietZoneMarginPx(sizePx, modules, style.quietZoneModules),
    data: toQrData(text),
    qrOptions: { errorCorrectionLevel: resolveEcLevel(style) },
    dotsOptions: {
      type: style.dots.type,
      color: style.dots.color,
      ...(dotGradient ? { gradient: dotGradient } : {}),
    },
    cornersSquareOptions: corner(style.corners.square.type, style.corners.square.color),
    cornersDotOptions: corner(style.corners.dot.type, style.corners.dot.color),
    backgroundOptions: {
      color: style.background.transparent ? 'rgba(0,0,0,0)' : style.background.color,
    },
    ...(style.logo
      ? {
          image: style.logo.src,
          imageOptions: {
            imageSize: style.logo.size,
            margin: style.logo.margin,
            hideBackgroundDots: style.logo.hideBackgroundDots,
            saveAsBlob: true,
          },
        }
      : {}),
  }
}
