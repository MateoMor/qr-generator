export type ContactFields = {
  firstName: string
  lastName: string
  phone: string
  email: string
  company: string
  jobTitle: string
  website: string
  address: string
}

export const emptyContact: ContactFields = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  company: '',
  jobTitle: '',
  website: '',
  address: '',
}

const esc = (s: string) =>
  s.trim().replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\r?\n/g, '\\n')

export const isEmptyVcard = (f: ContactFields) => Object.values(f).every((v) => v.trim() === '')

export function encodeVcard(f: ContactFields): string {
  if (isEmptyVcard(f)) return ''
  const first = esc(f.firstName)
  const last = esc(f.lastName)
  const fn = [first, last].filter(Boolean).join(' ') || esc(f.company)
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${last};${first};;;`, `FN:${fn}`]
  const add = (key: string, value: string) => {
    if (value.trim()) lines.push(`${key}:${esc(value)}`)
  }
  add('TEL', f.phone)
  add('EMAIL', f.email)
  add('ORG', f.company)
  add('TITLE', f.jobTitle)
  add('URL', f.website)
  if (f.address.trim()) lines.push(`ADR:;;${esc(f.address)};;;;`)
  lines.push('END:VCARD')
  return lines.join('\r\n')
}
