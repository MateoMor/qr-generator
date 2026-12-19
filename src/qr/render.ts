import QRCodeStyling, { type Options } from 'qr-code-styling'
import { iconById, iconDataUrl } from '../icons'
import { measure } from '../lib/capacity'
import { resolveEcLevel, toQrCodeStylingOptions, type Style } from '../lib/style'

/** Options for a code of `text` at `sizePx`, or null when the content is empty or too long. */
export function buildOptions(text: string, style: Style, sizePx: number): Options | null {
  if (!text) return null
  const cap = measure(text, resolveEcLevel(style))
  if (!cap.ok) return null
  return toQrCodeStylingOptions(withResolvedLogo(style), text, sizePx, cap.modules)
}

/** Built-in icons are re-rendered so generic ones follow the current dot color. */
export function withResolvedLogo(style: Style): Style {
  const logo = style.logo
  if (logo?.kind !== 'icon') return style
  const icon = iconById(logo.iconId)
  if (!icon) return style
  const tint = style.dots.gradient?.from ?? style.dots.color
  return { ...style, logo: { ...logo, src: iconDataUrl(icon, tint) } }
}

export async function renderBlob(
  text: string,
  style: Style,
  sizePx: number,
  ext: 'png' | 'svg',
): Promise<Blob | null> {
  const options = buildOptions(text, style, sizePx)
  if (!options) return null
  const qr = new QRCodeStyling(options)
  const data = await qr.getRawData(ext)
  if (!data) return null
  return data instanceof Blob
    ? data
    : new Blob([new Uint8Array(data)], { type: ext === 'png' ? 'image/png' : 'image/svg+xml' })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const canCopyImage = () =>
  typeof window !== 'undefined' && 'ClipboardItem' in window && !!navigator.clipboard?.write

export async function copyPng(blob: Blob): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
    return true
  } catch {
    return false
  }
}
