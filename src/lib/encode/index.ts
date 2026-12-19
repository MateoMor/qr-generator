import { encodeEmail, isEmptyEmail, type EmailFields } from './email'
import { encodePhone, isEmptyPhone, type PhoneFields } from './phone'
import { encodeSms, isEmptySms, type SmsFields } from './sms'
import { encodeText, isEmptyText, type TextFields } from './text'
import { encodeUrl, isEmptyUrl, type UrlFields } from './url'
import { emptyContact, encodeVcard, isEmptyVcard, type ContactFields } from './vcard'
import { encodeWifi, isEmptyWifi, type WifiFields } from './wifi'

export type {
  ContactFields,
  EmailFields,
  PhoneFields,
  SmsFields,
  TextFields,
  UrlFields,
  WifiFields,
}
export type { WifiSecurity } from './wifi'

export type FieldsByType = {
  url: UrlFields
  text: TextFields
  wifi: WifiFields
  contact: ContactFields
  email: EmailFields
  phone: PhoneFields
  sms: SmsFields
}
export type ContentType = keyof FieldsByType

export const CONTENT_TYPES: ContentType[] = [
  'url',
  'text',
  'wifi',
  'contact',
  'email',
  'phone',
  'sms',
]

export const CONTENT_LABELS: Record<ContentType, string> = {
  url: 'URL',
  text: 'Text',
  wifi: 'Wi-Fi',
  contact: 'Contact',
  email: 'Email',
  phone: 'Phone',
  sms: 'SMS',
}

export const defaultFields: FieldsByType = {
  url: { url: '' },
  text: { text: '' },
  wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
  contact: { ...emptyContact },
  email: { to: '', subject: '', body: '' },
  phone: { number: '' },
  sms: { number: '', message: '' },
}

const encoders: { [K in ContentType]: (f: FieldsByType[K]) => string } = {
  url: encodeUrl,
  text: encodeText,
  wifi: encodeWifi,
  contact: encodeVcard,
  email: encodeEmail,
  phone: encodePhone,
  sms: encodeSms,
}

const emptyChecks: { [K in ContentType]: (f: FieldsByType[K]) => boolean } = {
  url: isEmptyUrl,
  text: isEmptyText,
  wifi: isEmptyWifi,
  contact: isEmptyVcard,
  email: isEmptyEmail,
  phone: isEmptyPhone,
  sms: isEmptySms,
}

export const encode = <K extends ContentType>(type: K, fields: FieldsByType[K]): string =>
  encoders[type](fields)

export const isEmpty = <K extends ContentType>(type: K, fields: FieldsByType[K]): boolean =>
  emptyChecks[type](fields)
