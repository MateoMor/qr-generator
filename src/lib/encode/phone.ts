export type PhoneFields = { number: string }

export function cleanNumber(raw: string): string {
  const s = raw.trim()
  const digits = s.replace(/\D/g, '')
  return s.startsWith('+') && digits ? `+${digits}` : digits
}

export const isEmptyPhone = (f: PhoneFields) => cleanNumber(f.number).replace('+', '') === ''

export const encodePhone = (f: PhoneFields) => (isEmptyPhone(f) ? '' : `tel:${cleanNumber(f.number)}`)
