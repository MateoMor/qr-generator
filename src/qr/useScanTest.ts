import { useEffect, useRef, useState } from 'react'
import type { Capacity } from '../lib/capacity'
import { runChecks } from '../lib/checks'
import type { Style } from '../lib/style'
import { verdict, type Verdict } from '../lib/verdict'

export type ScanState =
  { status: 'idle' } | { status: 'checking' } | { status: 'done'; verdict: Verdict }

export const SCAN_DEBOUNCE_MS = 300

/** Debounced scan test of the current code. Only the latest run's result is applied. */
export function useScanTest(text: string, style: Style, capacity: Capacity): ScanState {
  const [state, setState] = useState<ScanState>({ status: 'idle' })
  const runId = useRef(0)

  useEffect(() => {
    const id = ++runId.current
    if (!text || !capacity.ok) {
      setState({ status: 'idle' })
      return
    }
    setState({ status: 'checking' })
    const timer = setTimeout(async () => {
      try {
        const { scanTest } = await import('./scan') // loads the wasm lazily
        const { full, small } = await scanTest(text, style)
        if (id !== runId.current) return
        setState({
          status: 'done',
          verdict: verdict(text, full, small, runChecks(style, capacity)),
        })
      } catch (err) {
        if (id !== runId.current) return
        console.error('[scan]', err)
        setState({
          status: 'done',
          verdict: { level: 'fail', reasons: ['The scan check itself failed to run. Try again.'] },
        })
      }
    }, SCAN_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text, style, capacity])

  return state
}
