import {
  createContext,
  useContext,
  useDeferredValue,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { measure, type Capacity, type EcLevel } from '../lib/capacity'
import { defaultFields, encode, type ContentType, type FieldsByType } from '../lib/encode'
import { browserStorage, createStorage, type AppStorage } from '../lib/storage'
import { DEFAULT_STYLE, resolveEcLevel, type Style } from '../lib/style'

export type AppState = {
  type: ContentType
  /** Session-only: never persisted. */
  fieldsByType: FieldsByType
  style: Style
  exportSize: number
}

type Action =
  | { kind: 'setType'; type: ContentType }
  | { kind: 'setFields'; type: ContentType; patch: Partial<FieldsByType[ContentType]> }
  | { kind: 'updateStyle'; fn: (s: Style) => Style }
  | { kind: 'replaceStyle'; style: Style }
  | { kind: 'setExportSize'; size: number }

export const EXPORT_MIN = 128
export const EXPORT_MAX = 4096
export const clampExportSize = (n: number) =>
  Math.min(EXPORT_MAX, Math.max(EXPORT_MIN, Math.round(n) || EXPORT_MIN))

function reducer(state: AppState, a: Action): AppState {
  switch (a.kind) {
    case 'setType':
      return { ...state, type: a.type }
    case 'setFields':
      return {
        ...state,
        fieldsByType: {
          ...state.fieldsByType,
          [a.type]: { ...state.fieldsByType[a.type], ...a.patch },
        },
      }
    case 'updateStyle':
      return { ...state, style: a.fn(state.style) }
    case 'replaceStyle':
      return { ...state, style: a.style }
    case 'setExportSize':
      return { ...state, exportSize: clampExportSize(a.size) }
  }
}

type Ctx = {
  state: AppState
  /** The encoded content, always current (used for downloads). */
  text: string
  /** Lags behind `text` while typing fast; drives the preview, capacity and scan so input never stalls. */
  previewText: string
  ec: EcLevel
  capacity: Capacity
  storage: AppStorage
  storageOk: boolean
  setType: (t: ContentType) => void
  setFields: <K extends ContentType>(type: K, patch: Partial<FieldsByType[K]>) => void
  updateStyle: (fn: (s: Style) => Style) => void
  replaceStyle: (s: Style) => void
  resetStyle: () => void
  setExportSize: (n: number) => void
  reportStorageResult: (ok: boolean) => void
}

const AppContext = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const storage = useMemo(() => createStorage(browserStorage()), [])
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    type: storage.loadLastType(),
    fieldsByType: structuredClone(defaultFields),
    style: storage.loadLastStyle(),
    exportSize: 1024,
  }))
  const [storageOk, setStorageOk] = useState(true)

  // Persist style and type (never content), debounced.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const t = setTimeout(() => {
      const ok = storage.saveLastStyle(state.style) && storage.saveLastType(state.type)
      setStorageOk(ok)
    }, 300)
    return () => clearTimeout(t)
  }, [state.style, state.type, storage])

  const text = useMemo(
    () => encode(state.type, state.fieldsByType[state.type] as never),
    [state.type, state.fieldsByType],
  )
  const previewText = useDeferredValue(text)
  const ec = resolveEcLevel(state.style)
  const capacity = useMemo(() => measure(previewText, ec), [previewText, ec])

  const value = useMemo<Ctx>(
    () => ({
      state,
      text,
      previewText,
      ec,
      capacity,
      storage,
      storageOk,
      setType: (type) => dispatch({ kind: 'setType', type }),
      setFields: (type, patch) => dispatch({ kind: 'setFields', type, patch }),
      updateStyle: (fn) => dispatch({ kind: 'updateStyle', fn }),
      replaceStyle: (style) => dispatch({ kind: 'replaceStyle', style }),
      resetStyle: () => dispatch({ kind: 'replaceStyle', style: DEFAULT_STYLE }),
      setExportSize: (size) => dispatch({ kind: 'setExportSize', size }),
      reportStorageResult: setStorageOk,
    }),
    [state, text, previewText, ec, capacity, storage, storageOk],
  )
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside AppProvider')
  return ctx
}
