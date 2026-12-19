import type { Capacity, EcLevel } from './capacity'
import { resolveEcLevel, type Style } from './style'

export type WarningCode =
  'low-contrast' | 'inverted' | 'logo-too-large' | 'too-dense' | 'transparent-bg'
export type Warning = { code: WarningCode; severity: 'risk' | 'note'; message: string }

/** Largest logo (qr-code-styling imageSize coefficient) considered safe per EC level. Tunable. */
export const SAFE_LOGO_SIZE: Record<EcLevel, number> = { L: 0.15, M: 0.2, Q: 0.25, H: 0.3 }
export const MIN_CONTRAST = 4

function channel(c: number) {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

/** WCAG relative luminance of a #rrggbb color. */
export function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Every color that draws modules: dot color (or both gradient stops) plus explicit eye colors. */
function foregroundColors(style: Style): string[] {
  const dots = style.dots.gradient
    ? [style.dots.gradient.from, style.dots.gradient.to]
    : [style.dots.color]
  const eyes = [style.corners.square.color, style.corners.dot.color].filter(
    (c): c is string => c !== null,
  )
  return [...dots, ...eyes]
}

export function runChecks(style: Style, capacity: Capacity): Warning[] {
  const warnings: Warning[] = []
  // A transparent code is assumed to sit on a light surface.
  const bg = style.background.transparent ? '#ffffff' : style.background.color
  const fg = foregroundColors(style)
  const bgLum = luminance(bg)

  if (fg.some((c) => luminance(c) > bgLum)) {
    warnings.push({
      code: 'inverted',
      severity: 'risk',
      message:
        'Dots are lighter than the background. Many phone scanners can’t read inverted codes.',
    })
  }
  const worst = Math.min(...fg.map((c) => contrastRatio(c, bg)))
  if (worst < MIN_CONTRAST) {
    warnings.push({
      code: 'low-contrast',
      severity: 'risk',
      message: `Low contrast between dots and background (${worst.toFixed(1)}:1). Aim for at least ${MIN_CONTRAST}:1.`,
    })
  }
  if (style.logo) {
    const ec = resolveEcLevel(style)
    if (style.logo.size > SAFE_LOGO_SIZE[ec] + 1e-9) {
      warnings.push({
        code: 'logo-too-large',
        severity: 'risk',
        message: `Logo is larger than is safe at error correction ${ec} (max ${Math.round(SAFE_LOGO_SIZE[ec] * 100)}%).`,
      })
    }
  }
  if (capacity.ok && capacity.density === 'very dense') {
    warnings.push({
      code: 'too-dense',
      severity: 'risk',
      message: 'The code is very dense. Shorten the content or print it larger.',
    })
  }
  if (style.background.transparent) {
    warnings.push({
      code: 'transparent-bg',
      severity: 'note',
      message: 'Transparent background: place it on a light, plain surface.',
    })
  }
  return warnings
}
