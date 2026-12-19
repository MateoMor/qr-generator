import QRCodeStyling, { type Options } from 'qr-code-styling'
import { useEffect, useRef } from 'react'

/** Rendered large and cropped, so individual modules are big enough to see the shape. */
const RENDER_SIZE = 170
const SAMPLE = 'QR'

/** A tiny live-rendered QR showing one style option. */
export function Swatch({
  label,
  selected,
  onSelect,
  options,
  focus = 'dots',
}: {
  label: string
  selected: boolean
  onSelect: () => void
  options: Partial<Options>
  /** Which part of the code to zoom into. */
  focus?: 'dots' | 'corner'
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const key = JSON.stringify(options)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const qr = new QRCodeStyling({
      type: 'svg',
      width: RENDER_SIZE,
      height: RENDER_SIZE,
      margin: 0,
      data: SAMPLE,
      qrOptions: { errorCorrectionLevel: 'L' },
      ...JSON.parse(key),
    })
    el.replaceChildren()
    qr.append(el)
  }, [key])

  return (
    <button
      type="button"
      className={`swatch${selected ? ' on' : ''}`}
      aria-pressed={selected}
      aria-label={label}
      title={label}
      onClick={onSelect}
    >
      <span className={`swatch-img focus-${focus}`} aria-hidden>
        <span ref={ref} />
      </span>
      <span className="swatch-label">{label}</span>
    </button>
  )
}
