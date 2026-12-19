import { CONTENT_LABELS, CONTENT_TYPES } from '../../lib/encode'
import { useApp } from '../../state/store'
import { CapacityMeter } from './CapacityMeter'
import { ContentForm } from './ContentForm'

export function ContentPanel() {
  const { state, setType } = useApp()
  return (
    <section className="card content-panel" aria-label="Content">
      <div className="chips" role="tablist" aria-label="Content type">
        {CONTENT_TYPES.map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={state.type === t}
            className={`chip${state.type === t ? ' on' : ''}`}
            onClick={() => setType(t)}
          >
            {CONTENT_LABELS[t]}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={CONTENT_LABELS[state.type]}>
        <ContentForm />
      </div>
      <CapacityMeter />
    </section>
  )
}
