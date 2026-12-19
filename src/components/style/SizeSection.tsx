import type { EcLevel } from '../../lib/capacity'
import { useApp } from '../../state/store'
import { Slider } from '../ui'
import { ExportSizeInput } from './ExportSizeInput'
import { Section } from './Section'

const EC_HINTS: Record<'auto' | EcLevel, string> = {
  auto: 'M normally, H when there’s a logo.',
  L: 'Low: survives ~7% damage. Smallest code.',
  M: 'Medium: survives ~15% damage. Good default.',
  Q: 'Quartile: survives ~25% damage.',
  H: 'High: survives ~30% damage. Needed for logos.',
}
const EC_OPTIONS: ('auto' | EcLevel)[] = ['auto', 'L', 'M', 'Q', 'H']

export function SizeSection() {
  const { state, updateStyle, ec } = useApp()
  const current = state.style.ec
  return (
    <Section title="Size & quality">
      <div className="form-grid">
        <ExportSizeInput />
        <Slider
          label="Quiet zone (margin)"
          value={state.style.quietZoneModules}
          min={0}
          max={10}
          step={1}
          format={(v) => `${v} ${v === 1 ? 'module' : 'modules'}`}
          onChange={(quietZoneModules) => updateStyle((s) => ({ ...s, quietZoneModules }))}
          hint="Scanners need some empty space around the code; 4 is the standard."
        />
        <fieldset className="field">
          <legend>Error correction</legend>
          <div className="segmented" role="radiogroup" aria-label="Error correction">
            {EC_OPTIONS.map((o) => (
              <label key={o} className={current === o ? 'on' : ''}>
                <input
                  type="radio"
                  name="ec"
                  value={o}
                  checked={current === o}
                  onChange={() => updateStyle((s) => ({ ...s, ec: o }))}
                />
                {o === 'auto' ? `Auto (${ec})` : o}
              </label>
            ))}
          </div>
          <p className="hint" data-testid="ec-hint">
            {EC_HINTS[current]}
          </p>
        </fieldset>
      </div>
    </Section>
  )
}
