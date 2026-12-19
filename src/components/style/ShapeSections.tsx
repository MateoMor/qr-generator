import {
  CORNER_DOT_TYPES,
  CORNER_SQUARE_TYPES,
  DOT_TYPES,
  type CornerDotType,
  type CornerSquareType,
  type DotType,
} from '../../lib/style'
import { useApp } from '../../state/store'
import { Section } from './Section'
import { Swatch } from './Swatch'

const DOT_LABELS: Record<DotType, string> = {
  square: 'Square',
  dots: 'Dots',
  rounded: 'Rounded',
  'extra-rounded': 'Extra rounded',
  classy: 'Classy',
  'classy-rounded': 'Classy rounded',
}
const SQUARE_LABELS: Record<CornerSquareType, string> = {
  square: 'Square',
  dot: 'Circle',
  'extra-rounded': 'Rounded',
}
const CORNER_DOT_LABELS: Record<CornerDotType, string> = { square: 'Square', dot: 'Circle' }

export function DotsSection() {
  const { state, updateStyle } = useApp()
  return (
    <Section title="Dots" defaultOpen>
      <div className="swatches" role="group" aria-label="Dot shape">
        {DOT_TYPES.map((t) => (
          <Swatch
            key={t}
            label={DOT_LABELS[t]}
            selected={state.style.dots.type === t}
            onSelect={() => updateStyle((s) => ({ ...s, dots: { ...s.dots, type: t } }))}
            options={{ dotsOptions: { type: t } }}
          />
        ))}
      </div>
    </Section>
  )
}

export function CornersSection() {
  const { state, updateStyle } = useApp()
  const { square, dot } = state.style.corners
  return (
    <Section title="Corners">
      <h3 className="sub">Outer frame</h3>
      <div className="swatches" role="group" aria-label="Corner frame shape">
        {CORNER_SQUARE_TYPES.map((t) => (
          <Swatch
            key={t}
            label={`Frame: ${SQUARE_LABELS[t]}`}
            selected={square.type === t}
            onSelect={() =>
              updateStyle((s) => ({
                ...s,
                corners: { ...s.corners, square: { ...s.corners.square, type: t } },
              }))
            }
            focus="corner"
            options={{ cornersSquareOptions: { type: t }, dotsOptions: { color: '#c5cad1' } }}
          />
        ))}
      </div>
      <h3 className="sub">Inner dot</h3>
      <div className="swatches" role="group" aria-label="Corner dot shape">
        {CORNER_DOT_TYPES.map((t) => (
          <Swatch
            key={t}
            label={`Inner: ${CORNER_DOT_LABELS[t]}`}
            selected={dot.type === t}
            onSelect={() =>
              updateStyle((s) => ({
                ...s,
                corners: { ...s.corners, dot: { ...s.corners.dot, type: t } },
              }))
            }
            focus="corner"
            options={{
              cornersDotOptions: { type: t },
              dotsOptions: { color: '#c5cad1' },
              cornersSquareOptions: { color: '#c5cad1' },
            }}
          />
        ))}
      </div>
    </Section>
  )
}
