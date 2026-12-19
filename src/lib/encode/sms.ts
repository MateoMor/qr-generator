import { cleanNumber } from './phone'

export type SmsFields = { number: string; message: string }

export const isEmptySms = (f: SmsFields) => cleanNumber(f.number).replace('+', '') === ''

export const encodeSms = (f: SmsFields) =>
  isEmptySms(f) ? '' : `SMSTO:${cleanNumber(f.number)}:${f.message}`
