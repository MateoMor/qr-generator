import { describe, expect, it } from 'vitest'
import { encodeWifi, isEmptyWifi } from './wifi'

const base = { ssid: 'Home', password: 'p@ss', security: 'WPA' as const, hidden: false }

describe('encodeWifi', () => {
  it('encodes a WPA network', () => {
    expect(encodeWifi(base)).toBe('WIFI:T:WPA;S:Home;P:p@ss;H:false;;')
  })
  it('escapes special characters in ssid and password', () => {
    expect(encodeWifi({ ...base, ssid: 'My;Net', password: 'a\\b,c:d"e' })).toBe(
      'WIFI:T:WPA;S:My\\;Net;P:a\\\\b\\,c\\:d\\"e;H:false;;',
    )
  })
  it('omits the password for open networks', () => {
    expect(encodeWifi({ ...base, security: 'nopass' })).toBe('WIFI:T:nopass;S:Home;H:false;;')
  })
  it('encodes WPA2 and WPA3 as WPA', () => {
    expect(encodeWifi({ ...base, security: 'WPA2' })).toContain('T:WPA;')
    expect(encodeWifi({ ...base, security: 'WPA3' })).toContain('T:WPA;')
  })
  it('encodes WEP and hidden networks', () => {
    expect(encodeWifi({ ...base, security: 'WEP', hidden: true })).toBe(
      'WIFI:T:WEP;S:Home;P:p@ss;H:true;;',
    )
  })
  it('is empty without an ssid', () => {
    expect(isEmptyWifi({ ...base, ssid: ' ' })).toBe(true)
    expect(encodeWifi({ ...base, ssid: '' })).toBe('')
  })
})
