import type { WifiSecurity } from '../../lib/encode'
import { useApp } from '../../state/store'
import { PasswordInput, Select, TextInput, Toggle } from '../ui'

const SECURITY: { value: WifiSecurity; label: string }[] = [
  { value: 'WPA', label: 'WPA' },
  { value: 'WPA2', label: 'WPA2' },
  { value: 'WPA3', label: 'WPA3' },
  { value: 'WEP', label: 'WEP' },
  { value: 'nopass', label: 'None (open network)' },
]

export function ContentForm() {
  const { state, setFields } = useApp()
  const f = state.fieldsByType

  switch (state.type) {
    case 'url':
      return (
        <TextInput
          label="Website URL"
          type="url"
          placeholder="example.com"
          autoFocus
          value={f.url.url}
          onChange={(url) => setFields('url', { url })}
          hint="https:// is added for you if you leave it out."
        />
      )
    case 'text':
      return (
        <TextInput
          label="Text"
          multiline
          value={f.text.text}
          onChange={(text) => setFields('text', { text })}
        />
      )
    case 'wifi':
      return (
        <div className="form-grid">
          <TextInput
            label="Network name (SSID)"
            value={f.wifi.ssid}
            onChange={(ssid) => setFields('wifi', { ssid })}
          />
          <Select
            label="Security"
            value={f.wifi.security}
            options={SECURITY}
            onChange={(security) => setFields('wifi', { security })}
          />
          {f.wifi.security !== 'nopass' && (
            <PasswordInput
              label="Password"
              value={f.wifi.password}
              onChange={(password) => setFields('wifi', { password })}
            />
          )}
          <Toggle
            label="Hidden network"
            checked={f.wifi.hidden}
            onChange={(hidden) => setFields('wifi', { hidden })}
          />
        </div>
      )
    case 'contact': {
      const c = f.contact
      const set = (patch: Partial<typeof c>) => setFields('contact', patch)
      return (
        <div className="form-grid two">
          <TextInput
            label="First name"
            value={c.firstName}
            onChange={(firstName) => set({ firstName })}
          />
          <TextInput
            label="Last name"
            value={c.lastName}
            onChange={(lastName) => set({ lastName })}
          />
          <TextInput
            label="Phone"
            type="tel"
            value={c.phone}
            onChange={(phone) => set({ phone })}
          />
          <TextInput
            label="Email"
            type="email"
            value={c.email}
            onChange={(email) => set({ email })}
          />
          <TextInput label="Company" value={c.company} onChange={(company) => set({ company })} />
          <TextInput
            label="Job title"
            value={c.jobTitle}
            onChange={(jobTitle) => set({ jobTitle })}
          />
          <TextInput
            label="Website"
            type="url"
            value={c.website}
            onChange={(website) => set({ website })}
          />
          <TextInput label="Address" value={c.address} onChange={(address) => set({ address })} />
        </div>
      )
    }
    case 'email':
      return (
        <div className="form-grid">
          <TextInput
            label="To"
            type="email"
            value={f.email.to}
            onChange={(to) => setFields('email', { to })}
          />
          <TextInput
            label="Subject"
            value={f.email.subject}
            onChange={(subject) => setFields('email', { subject })}
          />
          <TextInput
            label="Message"
            multiline
            value={f.email.body}
            onChange={(body) => setFields('email', { body })}
          />
        </div>
      )
    case 'phone':
      return (
        <TextInput
          label="Phone number"
          type="tel"
          placeholder="+57 300 123 4567"
          value={f.phone.number}
          onChange={(number) => setFields('phone', { number })}
          hint="Include the country code so it works from anywhere."
        />
      )
    case 'sms':
      return (
        <div className="form-grid">
          <TextInput
            label="Phone number"
            type="tel"
            placeholder="+57 300 123 4567"
            value={f.sms.number}
            onChange={(number) => setFields('sms', { number })}
          />
          <TextInput
            label="Message"
            multiline
            value={f.sms.message}
            onChange={(message) => setFields('sms', { message })}
          />
        </div>
      )
  }
}
