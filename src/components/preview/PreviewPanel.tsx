import { useRef } from 'react'
import { useQrPreview } from '../../qr/useQrPreview'
import { useScanTest } from '../../qr/useScanTest'
import { useApp } from '../../state/store'
import { DownloadButtons } from './DownloadButtons'
import { ScanStatus } from './ScanStatus'
import './preview.css'

export function PreviewPanel() {
  const { previewText: text, state, capacity } = useApp()
  const ref = useRef<HTMLDivElement>(null)
  useQrPreview(ref, text, state.style)
  const scan = useScanTest(text, state.style, capacity)

  const empty = !text
  const tooLong = !capacity.ok
  const transparent = state.style.background.transparent

  return (
    <div className="card preview-card">
      <div className={`preview-frame${transparent ? ' checker' : ''}`}>
        <div ref={ref} className="preview-qr" data-testid="preview" hidden={empty || tooLong} />
        {empty && <p className="preview-placeholder">Enter some content to see your QR code.</p>}
        {!empty && tooLong && (
          <p className="preview-placeholder error">Too much content for a QR code. Shorten it.</p>
        )}
      </div>
      <ScanStatus scan={scan} />
      <DownloadButtons disabled={empty || tooLong} />
    </div>
  )
}
