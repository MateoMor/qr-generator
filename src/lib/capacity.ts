import qrcode from 'qrcode-generator'

export type EcLevel = 'L' | 'M' | 'Q' | 'H'
export type Density = 'simple' | 'dense' | 'very dense'

export type Capacity =
  | { ok: true; version: number; modules: number; bytes: number; fill: number; density: Density }
  | { ok: false; bytes: number; reason: 'too-long' }

/** Byte-mode capacity of a version-40 code, per error-correction level. */
export const MAX_BYTES: Record<EcLevel, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 }

/**
 * qr-code-styling (and qrcode-generator) turn each UTF-16 char into one byte with `& 0xff`,
 * which garbles anything outside Latin-1. Pre-encoding to a "binary string" of UTF-8 bytes
 * makes them emit proper UTF-8, which scanners auto-detect.
 */
export function toQrData(text: string): string {
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7f]*$/.test(text)) return text
  let out = ''
  for (const byte of new TextEncoder().encode(text)) out += String.fromCharCode(byte)
  return out
}

export const utf8Length = (text: string) => new TextEncoder().encode(text).length

/** Same mode selection qr-code-styling uses, so versions match the rendered code. */
export function qrMode(data: string): 'Numeric' | 'Alphanumeric' | 'Byte' {
  if (/^[0-9]*$/.test(data)) return 'Numeric'
  if (/^[0-9A-Z $%*+\-./:]*$/.test(data)) return 'Alphanumeric'
  return 'Byte'
}

export function densityOf(version: number): Density {
  if (version <= 6) return 'simple'
  if (version <= 15) return 'dense'
  return 'very dense'
}

export function measure(text: string, ec: EcLevel): Capacity {
  const bytes = utf8Length(text)
  const data = toQrData(text)
  try {
    const qr = qrcode(0, ec)
    qr.addData(data, qrMode(data))
    qr.make()
    const modules = qr.getModuleCount()
    const version = (modules - 17) / 4
    return {
      ok: true,
      version,
      modules,
      bytes,
      fill: Math.min(1, bytes / MAX_BYTES[ec]),
      density: densityOf(version),
    }
  } catch {
    return { ok: false, bytes, reason: 'too-long' }
  }
}
