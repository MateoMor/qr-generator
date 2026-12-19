import { useState } from 'react'
import type { SavedStyle } from '../../lib/storage'
import { useApp } from '../../state/store'
import { Section } from './Section'

export function SavedStylesSection() {
  const { storage, state, replaceStyle, storageOk, reportStorageResult } = useApp()
  const [list, setList] = useState<SavedStyle[]>(() => storage.listSaved())
  const [name, setName] = useState('')
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const apply = (ok: boolean) => {
    reportStorageResult(ok)
    setList(storage.listSaved())
  }

  const save = () => {
    const n = name.trim()
    if (!n) return
    apply(storage.saveNamed(n, state.style))
    setName('')
  }

  return (
    <Section title="Saved styles">
      <div className="form-grid">
        <form
          className="input-with-button"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <input
            type="text"
            aria-label="Style name"
            placeholder="Name this style, e.g. My brand"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            className="grow"
          />
          <button type="submit" className="btn small" disabled={!name.trim()}>
            Save current style
          </button>
        </form>
        {!storageOk && (
          <p className="hint error-text" role="alert">
            Couldn’t save. Browser storage is unavailable or full.
          </p>
        )}

        {list.length === 0 ? (
          <p className="hint">
            No saved styles yet. Styles keep shape, colors, logo and size, never the content.
          </p>
        ) : (
          <ul className="saved-list" aria-label="Saved styles">
            {list.map((s) => (
              <li key={s.id}>
                {renaming?.id === s.id ? (
                  <form
                    className="input-with-button grow"
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (renaming.name.trim())
                        apply(storage.renameSaved(s.id, renaming.name.trim()))
                      setRenaming(null)
                    }}
                  >
                    <input
                      type="text"
                      aria-label="New name"
                      autoFocus
                      value={renaming.name}
                      maxLength={40}
                      onChange={(e) => setRenaming({ id: s.id, name: e.target.value })}
                      onKeyDown={(e) => e.key === 'Escape' && setRenaming(null)}
                      className="grow"
                    />
                    <button type="submit" className="btn small">
                      OK
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="saved-name">{s.name}</span>
                    {confirmDelete === s.id ? (
                      <span className="button-row">
                        <span className="hint">Delete?</span>
                        <button
                          type="button"
                          className="btn small danger"
                          onClick={() => {
                            apply(storage.removeSaved(s.id))
                            setConfirmDelete(null)
                          }}
                        >
                          Yes, delete
                        </button>
                        <button
                          type="button"
                          className="btn small ghost"
                          onClick={() => setConfirmDelete(null)}
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <span className="button-row">
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => replaceStyle(s.style)}
                          aria-label={`Apply ${s.name}`}
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          className="btn small ghost"
                          onClick={() => setRenaming({ id: s.id, name: s.name })}
                          aria-label={`Rename ${s.name}`}
                        >
                          Rename
                        </button>
                        <button
                          type="button"
                          className="btn small ghost danger"
                          onClick={() => setConfirmDelete(s.id)}
                          aria-label={`Delete ${s.name}`}
                        >
                          Delete
                        </button>
                      </span>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  )
}
