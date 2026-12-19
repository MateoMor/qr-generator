import type { ScanState } from '../../qr/useScanTest'

const LABELS = {
  ok: { icon: '✅', title: 'Scans OK' },
  warn: { icon: '⚠️', title: 'Might not scan' },
  fail: { icon: '❌', title: 'Doesn’t scan' },
} as const

export function ScanStatus({ scan }: { scan: ScanState }) {
  let body
  if (scan.status === 'idle') {
    body = <p className="scan-line muted">The scan check runs once there’s content.</p>
  } else if (scan.status === 'checking') {
    body = (
      <p className="scan-line muted">
        <span className="spinner" aria-hidden /> Checking that it scans…
      </p>
    )
  } else {
    const { level, reasons } = scan.verdict
    body = (
      <>
        <p className={`scan-line scan-${level}`} data-testid="scan-level" data-level={level}>
          <span aria-hidden>{LABELS[level].icon}</span> <strong>{LABELS[level].title}</strong>
        </p>
        {reasons.length > 0 && (
          <ul className="scan-reasons">
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </>
    )
  }
  return (
    <div className="scan-status" aria-live="polite">
      {body}
      <p className="scan-footnote">Passing makes scanning likely, not guaranteed.</p>
    </div>
  )
}
