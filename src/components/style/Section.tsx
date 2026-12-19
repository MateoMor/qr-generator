import { useId, useState, type ReactNode } from 'react'

export function Section({
  title,
  defaultOpen = false,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section className="card section">
      <h2 className="section-title">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
        >
          <span>{title}</span>
          <span className="chevron" aria-hidden>
            ▸
          </span>
        </button>
      </h2>
      <div id={id} className="section-body" hidden={!open}>
        {children}
      </div>
    </section>
  )
}
