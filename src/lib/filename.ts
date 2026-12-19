const pad = (n: number) => String(n).padStart(2, '0')

export function qrFilename(type: string, ext: 'png' | 'svg', now = new Date()): string {
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}`
  return `qr-${type}-${date}-${time}.${ext}`
}
