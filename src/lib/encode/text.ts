export type TextFields = { text: string }

export const isEmptyText = (f: TextFields) => f.text.trim() === ''

export const encodeText = (f: TextFields) => (isEmptyText(f) ? '' : f.text)
