export type UrlFields = { url: string }

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i
const NO_SLASH_SCHEMES = /^(mailto|tel|sms|smsto|geo|bitcoin|whatsapp|spotify|data|magnet):/i

export const isEmptyUrl = (f: UrlFields) => f.url.trim() === ''

export function encodeUrl(f: UrlFields): string {
  const url = f.url.trim()
  if (!url) return ''
  if (HAS_SCHEME.test(url) || NO_SLASH_SCHEMES.test(url)) return url
  return `https://${url}`
}
