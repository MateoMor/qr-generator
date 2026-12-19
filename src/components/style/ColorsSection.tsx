import type { GradientSpec } from '../../lib/style'
import { useApp } from '../../state/store'
import { Select, Slider, Toggle } from '../ui'
import { ColorInput } from './ColorInput'
import { Section } from './Section'

export function ColorsSection() {
  const { state, updateStyle, resetStyle } = useApp()
  const { dots, background, corners } = state.style
  const g = dots.gradient
  const eyesSame = corners.square.color === null && corners.dot.color === null

  const setGradient = (patch: Partial<GradientSpec>) =>
    updateStyle((s) =>
      s.dots.gradient
        ? { ...s, dots: { ...s.dots, gradient: { ...s.dots.gradient, ...patch } } }
        : s,
    )

  return (
    <Section title="Colors">
      <div className="form-grid">
        <Toggle
          label="Gradient"
          checked={g !== null}
          onChange={(on) =>
            updateStyle((s) => ({
              ...s,
              dots: {
                ...s.dots,
                gradient: on
                  ? { type: 'linear', rotationDeg: 45, from: s.dots.color, to: '#3b5bdb' }
                  : null,
              },
            }))
          }
        />
        {g === null ? (
          <ColorInput
            label="Dots"
            value={dots.color}
            onChange={(color) => updateStyle((s) => ({ ...s, dots: { ...s.dots, color } }))}
          />
        ) : (
          <div className="form-grid two">
            <ColorInput
              label="Gradient start"
              value={g.from}
              onChange={(from) => setGradient({ from })}
            />
            <ColorInput label="Gradient end" value={g.to} onChange={(to) => setGradient({ to })} />
            <Select
              label="Gradient type"
              value={g.type}
              options={[
                { value: 'linear', label: 'Linear' },
                { value: 'radial', label: 'Radial' },
              ]}
              onChange={(type) => setGradient({ type })}
            />
            {g.type === 'linear' && (
              <Slider
                label="Angle"
                value={g.rotationDeg}
                min={0}
                max={360}
                step={5}
                format={(v) => `${v}°`}
                onChange={(rotationDeg) => setGradient({ rotationDeg })}
              />
            )}
          </div>
        )}

        <div className="form-grid two">
          <ColorInput
            label="Background"
            value={background.color}
            onChange={(color) =>
              updateStyle((s) => ({ ...s, background: { ...s.background, color } }))
            }
          />
          <div className="field align-end">
            <Toggle
              label="Transparent background"
              checked={background.transparent}
              onChange={(transparent) =>
                updateStyle((s) => ({ ...s, background: { ...s.background, transparent } }))
              }
            />
          </div>
        </div>

        <Toggle
          label="Corner eyes same color as dots"
          checked={eyesSame}
          onChange={(same) =>
            updateStyle((s) => ({
              ...s,
              corners: {
                square: {
                  ...s.corners.square,
                  color: same ? null : (s.dots.gradient?.from ?? s.dots.color),
                },
                dot: {
                  ...s.corners.dot,
                  color: same ? null : (s.dots.gradient?.from ?? s.dots.color),
                },
              },
            }))
          }
        />
        {!eyesSame && (
          <div className="form-grid two">
            <ColorInput
              label="Eye frame"
              value={corners.square.color ?? dots.color}
              onChange={(color) =>
                updateStyle((s) => ({
                  ...s,
                  corners: { ...s.corners, square: { ...s.corners.square, color } },
                }))
              }
            />
            <ColorInput
              label="Eye center"
              value={corners.dot.color ?? dots.color}
              onChange={(color) =>
                updateStyle((s) => ({
                  ...s,
                  corners: { ...s.corners, dot: { ...s.corners.dot, color } },
                }))
              }
            />
          </div>
        )}

        <div className="button-row">
          <button
            type="button"
            className="btn small"
            onClick={() =>
              updateStyle((s) => ({
                ...s,
                dots: { ...s.dots, color: s.background.color },
                background: { ...s.background, color: s.dots.color },
              }))
            }
          >
            Swap colors
          </button>
          <button type="button" className="btn small ghost" onClick={resetStyle}>
            Reset style
          </button>
        </div>
      </div>
    </Section>
  )
}
