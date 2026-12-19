import QRCodeStyling from 'qr-code-styling'
import { useEffect, useRef, type RefObject } from 'react'
import type { Style } from '../lib/style'
import { buildOptions } from './render'

export const PREVIEW_SIZE = 320

/** Keeps one QRCodeStyling instance in `container`, updated at most once per frame. */
export function useQrPreview(container: RefObject<HTMLDivElement | null>, text: string, style: Style) {
  const qrRef = useRef<QRCodeStyling | null>(null)

  useEffect(() => {
    const el = container.current
    if (!el) return
    const frame = requestAnimationFrame(() => {
      const options = buildOptions(text, style, PREVIEW_SIZE)
      if (!options) {
        qrRef.current = null
        el.replaceChildren()
        return
      }
      if (!qrRef.current || !el.firstChild) {
        el.replaceChildren()
        qrRef.current = new QRCodeStyling(options)
        qrRef.current.append(el)
      } else {
        qrRef.current.update(options)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [container, text, style])
}
