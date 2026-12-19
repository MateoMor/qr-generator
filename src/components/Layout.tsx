import type { ReactNode } from 'react'

export function Layout({ controls, preview }: { controls: ReactNode; preview: ReactNode }) {
  return (
    <div className="app">
      <header className="app-header">
        <h1>QR Generator</h1>
      </header>
      <div className="layout">
        <aside className="preview-col" aria-label="Preview and download">
          {preview}
        </aside>
        <main className="controls-col">{controls}</main>
      </div>
    </div>
  )
}
