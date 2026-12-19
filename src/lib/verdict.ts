import type { Warning } from './checks'

export type DecodeResult = { ok: boolean; text?: string }
export type Verdict = { level: 'ok' | 'warn' | 'fail'; reasons: string[] }

/**
 * Spec §5.6: ✅ only if both sizes decode to the exact content and no risk warning fires;
 * ⚠️ if one size fails or a risk warning fires; ❌ if both fail or any decode is wrong.
 */
export function verdict(
  expected: string,
  full: DecodeResult,
  small: DecodeResult,
  warnings: Warning[],
): Verdict {
  const risks = warnings.filter((w) => w.severity === 'risk').map((w) => w.message)
  const mismatch = [full, small].some((r) => r.ok && r.text !== expected)

  if (mismatch)
    return { level: 'fail', reasons: ['The code reads back as different content.', ...risks] }
  if (!full.ok && !small.ok)
    return { level: 'fail', reasons: ['The code could not be read.', ...risks] }
  if (!small.ok)
    return {
      level: 'warn',
      reasons: ['Readable at full size, but not when small or far away.', ...risks],
    }
  if (!full.ok)
    return { level: 'warn', reasons: ['Readable when small, but not at full size.', ...risks] }
  if (risks.length) return { level: 'warn', reasons: risks }
  return { level: 'ok', reasons: [] }
}
