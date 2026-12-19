import { useMemo, useRef, useState } from 'react'
import { measure } from './lib/capacity'
import { DEFAULT_STYLE, resolveEcLevel, type Style } from './lib/style'
import { useQrPreview } from './qr/useQrPreview'
import { useScanTest } from './qr/useScanTest'

// Temporary debug page for Task 7; replaced by the real editor in Task 8.
export default function App() {
  const [text, setText] = useState('https://example.com')
  const [color, setColor] = useState('#000000')
  const style: Style = useMemo(() => ({ ...DEFAULT_STYLE, dots: { ...DEFAULT_STYLE.dots, type: 'rounded', color } }), [color])
  const capacity = useMemo(() => measure(text, resolveEcLevel(style)), [text, style])
  const ref = useRef<HTMLDivElement>(null)
  useQrPreview(ref, text, style)
  const scan = useScanTest(text, style, capacity)
  return (
    <main>
      <h1>QR Generator</h1>
      <input aria-label="text" value={text} onChange={(e) => setText(e.target.value)} />
      <input aria-label="color" value={color} onChange={(e) => setColor(e.target.value)} />
      <div ref={ref} data-testid="preview" />
      <p data-testid="scan">{scan.status === 'done' ? scan.verdict.level : scan.status}</p>
    </main>
  )
}
