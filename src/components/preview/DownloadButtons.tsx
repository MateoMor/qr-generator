import { useEffect, useState } from 'react'
import { qrFilename } from '../../lib/filename'
import { canCopyImage, copyPng, downloadBlob, renderBlob } from '../../qr/render'
import { useApp } from '../../state/store'
import { ExportSizeInput } from '../style/ExportSizeInput'

/** Never blocked by a scan warning; only by empty or too-long content (spec §5.6). */
export function DownloadButtons({ disabled }: { disabled: boolean }) {
  const { text, state } = useApp()
  const [busy, setBusy] = useState<null | 'png' | 'svg' | 'copy'>(null)
  const [toast, setToast] = useState<string | null>(null)
  const copySupported = canCopyImage()

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2000)
    return () => clearTimeout(t)
  }, [toast])

  const run = async (kind: 'png' | 'svg' | 'copy') => {
    setBusy(kind)
    try {
      const blob = await renderBlob(
        text,
        state.style,
        state.exportSize,
        kind === 'svg' ? 'svg' : 'png',
      )
      if (!blob) throw new Error('render failed')
      if (kind === 'copy')
        setToast(
          (await copyPng(blob)) ? 'Copied to clipboard' : 'Couldn’t copy. Try downloading instead.',
        )
      else downloadBlob(blob, qrFilename(state.type, kind))
    } catch {
      setToast('Something went wrong creating the image.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="downloads">
      <button
        type="button"
        className="btn primary"
        disabled={disabled || busy !== null}
        onClick={() => run('png')}
      >
        {busy === 'png' ? 'Preparing…' : 'Download PNG'}
      </button>
      <div className="downloads-row">
        <button
          type="button"
          className="btn"
          disabled={disabled || busy !== null}
          onClick={() => run('svg')}
        >
          {busy === 'svg' ? 'Preparing…' : 'SVG'}
        </button>
        {copySupported && (
          <button
            type="button"
            className="btn"
            disabled={disabled || busy !== null}
            onClick={() => run('copy')}
          >
            {busy === 'copy' ? 'Copying…' : 'Copy'}
          </button>
        )}
      </div>
      <ExportSizeInput compact />
      <p className="toast" role="status" aria-live="polite">
        {toast}
      </p>
    </div>
  )
}
