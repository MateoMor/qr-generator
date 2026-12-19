import { readFileSync } from 'node:fs'
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader'

let prepared = false

/** Decode a QR from an image file (PNG/SVG-rasterized) in Node, using the local wasm. */
export async function decodeFile(path: string): Promise<string | null> {
  if (!prepared) {
    prepareZXingModule({
      overrides: {
        wasmBinary: readFileSync('node_modules/zxing-wasm/dist/reader/zxing_reader.wasm')
          .buffer as ArrayBuffer,
      },
    })
    prepared = true
  }
  const results = await readBarcodes(new Uint8Array(readFileSync(path)), {
    formats: ['QRCode'],
    tryHarder: true,
    tryInvert: false,
  })
  return results.find((r) => r.isValid)?.text ?? null
}
