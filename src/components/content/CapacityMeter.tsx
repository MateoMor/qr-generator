import { useApp } from '../../state/store'

export function CapacityMeter() {
  const { capacity, previewText: text, ec } = useApp()
  if (!text) return null

  if (!capacity.ok) {
    return (
      <div className="capacity error" data-testid="capacity" role="alert">
        <div className="capacity-bar">
          <span style={{ width: '100%' }} />
        </div>
        <p>
          Too long: {capacity.bytes.toLocaleString()} bytes is more than a QR code can hold at error
          correction {ec}.
        </p>
      </div>
    )
  }

  const pct = Math.max(2, Math.round(capacity.fill * 100))
  const level = capacity.fill > 0.8 ? 'warn' : 'ok'
  return (
    <div className={`capacity ${level}`} data-testid="capacity">
      <div className="capacity-bar" aria-hidden>
        <span style={{ width: `${pct}%` }} />
      </div>
      <p>
        {capacity.bytes.toLocaleString()} bytes · <strong>{capacity.density}</strong> code
        {level === 'warn' && ' · nearly full, consider shortening'}
      </p>
    </div>
  )
}
