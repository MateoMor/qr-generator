import { expect, it } from 'vitest'
import { qrFilename } from './filename'

it('builds qr-<type>-<yyyymmdd-hhmm>.<ext> in local time', () => {
  const d = new Date(2026, 11, 3, 9, 5)
  expect(qrFilename('wifi', 'png', d)).toBe('qr-wifi-20261203-0905.png')
  expect(qrFilename('url', 'svg', d)).toBe('qr-url-20261203-0905.svg')
})
