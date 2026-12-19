import { useEffect, useState } from 'react'
import { Field } from '../ui'

const HEX = /^#[0-9a-f]{6}$/i

/** Native color picker plus a hex field; the hex field only commits valid values. */
export function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (hex: string) => void
}) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])

  const commit = (v: string) => {
    const hex = v.startsWith('#') ? v : `#${v}`
    if (HEX.test(hex)) onChange(hex.toLowerCase())
  }

  return (
    <Field label={label}>
      {(id) => (
        <div className="color-input">
          <input
            type="color"
            aria-label={`${label} picker`}
            value={HEX.test(value) ? value : '#000000'}
            onChange={(e) => onChange(e.target.value)}
          />
          <input
            id={id}
            type="text"
            className={HEX.test(draft.startsWith('#') ? draft : `#${draft}`) ? '' : 'invalid'}
            value={draft}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => {
              setDraft(e.target.value)
              commit(e.target.value)
            }}
            onBlur={() => setDraft(value)}
          />
        </div>
      )}
    </Field>
  )
}
