import { useEffect, useState } from 'react'
import { EXPORT_MAX, EXPORT_MIN, useApp } from '../../state/store'
import { Field } from '../ui'

export const SIZE_PRESETS = [256, 512, 1024, 2048, 4096]

export function ExportSizeInput({ compact = false }: { compact?: boolean }) {
  const { state, setExportSize } = useApp()
  const size = state.exportSize
  const isPreset = SIZE_PRESETS.includes(size)
  const [custom, setCustom] = useState(!isPreset)
  const [draft, setDraft] = useState(String(size))
  useEffect(() => setDraft(String(size)), [size])

  return (
    <Field label={compact ? 'Export size' : 'Export size (pixels)'}>
      {(id) => (
        <div className="export-size">
          <select
            id={id}
            value={custom ? 'custom' : String(size)}
            onChange={(e) => {
              if (e.target.value === 'custom') setCustom(true)
              else {
                setCustom(false)
                setExportSize(Number(e.target.value))
              }
            }}
          >
            {SIZE_PRESETS.map((p) => (
              <option key={p} value={p}>
                {p} × {p}
              </option>
            ))}
            <option value="custom">Custom…</option>
          </select>
          {custom && (
            <input
              type="number"
              aria-label="Custom export size"
              min={EXPORT_MIN}
              max={EXPORT_MAX}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => setExportSize(Number(draft))}
              onKeyDown={(e) => e.key === 'Enter' && setExportSize(Number(draft))}
            />
          )}
        </div>
      )}
    </Field>
  )
}
