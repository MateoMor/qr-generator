import { CONTENT_TYPES, type ContentType } from './encode'
import { DEFAULT_STYLE, type Style } from './style'

export const KEYS = {
  lastStyle: 'qr.lastStyle',
  lastType: 'qr.lastType',
  saved: 'qr.savedStyles',
} as const

export type SavedStyle = { id: string; name: string; style: Style; createdAt: number }

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Merge a stored style over the defaults so older or partial data still loads. */
export function normalizeStyle(raw: unknown): Style | null {
  if (!isObj(raw) || raw.schemaVersion !== 1) return null
  const r = raw as Partial<Style>
  return {
    ...DEFAULT_STYLE,
    ...r,
    dots: { ...DEFAULT_STYLE.dots, ...(isObj(r.dots) ? r.dots : {}) },
    corners: {
      square: {
        ...DEFAULT_STYLE.corners.square,
        ...(isObj(r.corners?.square) ? r.corners.square : {}),
      },
      dot: { ...DEFAULT_STYLE.corners.dot, ...(isObj(r.corners?.dot) ? r.corners.dot : {}) },
    },
    background: { ...DEFAULT_STYLE.background, ...(isObj(r.background) ? r.background : {}) },
    logo: isObj(r.logo) ? (r.logo as Style['logo']) : null,
    schemaVersion: 1,
  }
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`

export function createStorage(storage: Storage | null) {
  const read = (key: string): unknown => {
    try {
      const raw = storage?.getItem(key)
      return raw == null ? null : JSON.parse(raw)
    } catch {
      return null
    }
  }
  const write = (key: string, value: unknown): boolean => {
    if (!storage) return false
    try {
      storage.setItem(key, JSON.stringify(value))
      return true
    } catch {
      return false
    }
  }

  const listSaved = (): SavedStyle[] => {
    const raw = read(KEYS.saved)
    if (!Array.isArray(raw)) return []
    return raw.flatMap((item) => {
      if (!isObj(item) || typeof item.id !== 'string' || typeof item.name !== 'string') return []
      const style = normalizeStyle(item.style)
      return style
        ? [{ id: item.id, name: item.name, style, createdAt: Number(item.createdAt) || 0 }]
        : []
    })
  }

  return {
    loadLastStyle: (): Style => normalizeStyle(read(KEYS.lastStyle)) ?? DEFAULT_STYLE,
    saveLastStyle: (style: Style) => write(KEYS.lastStyle, style),
    loadLastType: (): ContentType => {
      const t = read(KEYS.lastType)
      return CONTENT_TYPES.includes(t as ContentType) ? (t as ContentType) : 'url'
    },
    saveLastType: (type: ContentType) => write(KEYS.lastType, type),

    listSaved,
    saveNamed(name: string, style: Style): boolean {
      const list = listSaved()
      const existing = list.find((s) => s.name === name)
      const next = existing
        ? list.map((s) => (s.id === existing.id ? { ...s, style } : s))
        : [...list, { id: newId(), name, style, createdAt: Date.now() }]
      return write(KEYS.saved, next)
    },
    renameSaved: (id: string, name: string) =>
      write(
        KEYS.saved,
        listSaved().map((s) => (s.id === id ? { ...s, name } : s)),
      ),
    removeSaved: (id: string) =>
      write(
        KEYS.saved,
        listSaved().filter((s) => s.id !== id),
      ),
  }
}

export type AppStorage = ReturnType<typeof createStorage>

/** localStorage, or null when the browser blocks it. */
export function browserStorage(): Storage | null {
  try {
    const s = window.localStorage
    const probe = '__qr_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}
