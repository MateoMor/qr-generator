import QRCodeStyling from 'qr-code-styling'
import { useEffect, useRef, type RefObject } from 'react'
import type { Style } from '../lib/style'
import { buildOptions } from './render'

export const PREVIEW_SIZE = 320
/** If a redraw took longer than this, batch further changes instead of redrawing every keystroke. */
const SLOW_DRAW_MS = 12
const BATCH_DELAY_MS = 120

/**
 * Keeps one QRCodeStyling instance in `container`. Cheap codes redraw on the next frame;
 * once a redraw proves slow (dense codes), updates are batched so typing never stalls.
 */
export function useQrPreview(
  container: RefObject<HTMLDivElement | null>,
  text: string,
  style: Style,
) {
  const qrRef = useRef<QRCodeStyling | null>(null)
  const lastDrawMs = useRef(0)

  useEffect(() => {
    const el = container.current
    if (!el) return
    const draw = () => {
      const started = performance.now()
      const options = buildOptions(text, style, PREVIEW_SIZE)
      if (!options) {
        qrRef.current = null
        el.replaceChildren()
      } else if (!qrRef.current || !el.firstChild) {
        el.replaceChildren()
        qrRef.current = new QRCodeStyling(options)
        qrRef.current.append(el)
      } else {
        qrRef.current.update(options)
      }
      lastDrawMs.current = performance.now() - started
    }
    if (lastDrawMs.current > SLOW_DRAW_MS) {
      const t = setTimeout(draw, BATCH_DELAY_MS)
      return () => clearTimeout(t)
    }
    const frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [container, text, style])
}
