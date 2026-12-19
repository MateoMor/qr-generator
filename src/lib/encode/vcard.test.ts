import { describe, expect, it } from 'vitest'
import { emptyContact, encodeVcard, isEmptyVcard } from './vcard'

describe('encodeVcard', () => {
  it('builds a vCard 3.0 with CRLF and only filled fields', () => {
    const out = encodeVcard({
      ...emptyContact,
      firstName: 'Ana',
      lastName: 'Gómez',
      phone: '+57 300',
      email: 'ana@x.co',
    })
    expect(out).toBe(
      [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Gómez;Ana;;;',
        'FN:Ana Gómez',
        'TEL:+57 300',
        'EMAIL:ana@x.co',
        'END:VCARD',
      ].join('\r\n'),
    )
  })
  it('includes org, title, url and address', () => {
    const out = encodeVcard({
      ...emptyContact,
      firstName: 'Ana',
      company: 'ACME',
      jobTitle: 'CEO',
      website: 'acme.co',
      address: 'Calle 1',
    })
    expect(out).toContain('\r\nORG:ACME\r\n')
    expect(out).toContain('\r\nTITLE:CEO\r\n')
    expect(out).toContain('\r\nURL:acme.co\r\n')
    expect(out).toContain('\r\nADR:;;Calle 1;;;;\r\n')
  })
  it('escapes commas, semicolons, backslashes and newlines', () => {
    const out = encodeVcard({ ...emptyContact, company: 'A, B; C\\D', address: 'L1\nL2' })
    expect(out).toContain('ORG:A\\, B\\; C\\\\D')
    expect(out).toContain('ADR:;;L1\\nL2;;;;')
  })
  it('falls back to the company for FN', () => {
    const out = encodeVcard({ ...emptyContact, company: 'ACME' })
    expect(out).toContain('\r\nFN:ACME\r\n')
    expect(out).toContain('\r\nN:;;;;\r\n')
  })
  it('is empty with no fields', () => {
    expect(isEmptyVcard(emptyContact)).toBe(true)
    expect(encodeVcard(emptyContact)).toBe('')
  })
})
