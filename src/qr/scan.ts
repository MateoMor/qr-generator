import { prepareZXingModule, readBarcodes, type ReaderOptions } from 'zxing-wasm/reader'
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'
import type { DecodeResult } from '../lib/verdict'
import type { Style } from '../lib/style'
import { renderBlob } from './render'

// Serve the reader wasm from our own bundle; by default zxing-wasm fetches it from jsDelivr.
prepareZXingModule({
  overrides: {
    locateFile: (path: string, prefix: string) =>
      path.endsWith('.wasm') ? wasmUrl : prefix + path,
  },
})

const READER: ReaderOptions = {
  formats: ['QRCode'],
  tryHarder: true,
  tryInvert: false,
  maxNumberOfSymbols: 1,
}

export const FULL_SIZE = 1024
export const SMALL_SIZE = 300

/** Draw a bitmap onto an opaque white canvas at `size`, like a print on paper, and return its pixels. */
function pixelsAt(bitmap: ImageBitmap, size: number): ImageData {
  const canvas = new OffscreenCanvas(size, size)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('2D canvas unavailable')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, size, size)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, size, size)
  return ctx.getImageData(0, 0, size, size)
}

async function decode(pixels: ImageData): Promise<DecodeResult> {
  const results = await readBarcodes(pixels, READER)
  const hit = results.find((r) => r.isValid)
  return hit ? { ok: true, text: hit.text } : { ok: false }
}

/**
 * Render the code once at full size, then decode it at full size and scaled down to
 * SMALL_SIZE (approximating a phone camera at a distance).
 */
export async function scanTest(
  text: string,
  style: Style,
): Promise<{ full: DecodeResult; small: DecodeResult }> {
  const blob = await renderBlob(text, style, FULL_SIZE, 'png')
  if (!blob) return { full: { ok: false }, small: { ok: false } }
  const bitmap = await createImageBitmap(blob)
  try {
    const full = await decode(pixelsAt(bitmap, FULL_SIZE))
    const small = await decode(pixelsAt(bitmap, SMALL_SIZE))
    return { full, small }
  } finally {
    bitmap.close()
  }
}
