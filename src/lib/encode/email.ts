export type EmailFields = { to: string; subject: string; body: string }

const enc = (s: string) => encodeURIComponent(s.replace(/\r?\n/g, '\r\n'))

export const isEmptyEmail = (f: EmailFields) => f.to.trim() === ''

export function encodeEmail(f: EmailFields): string {
  if (isEmptyEmail(f)) return ''
  const query = [
    f.subject ? `subject=${enc(f.subject)}` : '',
    f.body ? `body=${enc(f.body)}` : '',
  ].filter(Boolean)
  return `mailto:${f.to.trim()}${query.length ? `?${query.join('&')}` : ''}`
}
