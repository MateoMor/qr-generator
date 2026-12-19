export type WifiSecurity = 'WPA' | 'WPA2' | 'WPA3' | 'WEP' | 'nopass'
export type WifiFields = { ssid: string; password: string; security: WifiSecurity; hidden: boolean }

const escape = (s: string) => s.replace(/([\\;,:"])/g, '\\$1')

export const isEmptyWifi = (f: WifiFields) => f.ssid.trim() === ''

export function encodeWifi(f: WifiFields): string {
  if (isEmptyWifi(f)) return ''
  const type = f.security === 'WEP' ? 'WEP' : f.security === 'nopass' ? 'nopass' : 'WPA'
  const pass = type === 'nopass' ? '' : `P:${escape(f.password)};`
  return `WIFI:T:${type};S:${escape(f.ssid)};${pass}H:${f.hidden};;`
}
