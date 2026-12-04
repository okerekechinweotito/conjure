import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Cpu, LoaderCircle } from 'lucide-react'
import { api } from './api'

interface Model {
  id: string
  name: string
}

// Which model the Conjurer uses, drawn like Crew's composer model picker: a small muted
// trigger, and a card above it with a filter box and one row per model.
// With a build open it switches that build's session; either way it is saved for new builds.
export function ModelPicker({ buildId, current }: { buildId?: string; current?: string | null }) {
  const [models, setModels] = useState<Model[]>([])
  const [value, setValue] = useState(current ?? '')
  const [note, setNote] = useState<string | null>(null)
  const [hint, setHint] = useState<string | null>(null) // Crew withheld the model list; the owner step
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const [active, setActive] = useState(0)
  const box = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    api
      .get<{ models: Model[]; default: string; hint?: string }>('/models')
      .then((r) => {
        setModels(r.models ?? [])
        setHint(r.hint ?? null)
        setValue((v) => v || current || r.default || '')
      })
      .catch(() => setModels([]))
  }, [current])

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', down)
    return () => document.removeEventListener('mousedown', down)
  }, [open])

  const shown = useMemo(() => {
    const f = filter.trim().toLowerCase()
    return f ? models.filter((m) => m.name.toLowerCase().includes(f) || m.id.toLowerCase().includes(f)) : models
  }, [models, filter])

  async function choose(model: string) {
    setOpen(false)
    setFilter('')
    if (model === value) return
    const before = value
    setValue(model)
    setBusy(true)
    setNote(null)
    try {
      if (buildId) await api.post(`/builds/${buildId}/model`, { model })
      else await api.post('/settings/model', { model })
    } catch (e) {
      setValue(before)
      setNote(e instanceof Error ? e.message : 'Crew did not switch the model.')
    } finally {
      setBusy(false)
    }
  }

  function keys(e: React.KeyboardEvent) {
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, shown.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter' && shown[active]) { e.preventDefault(); choose(shown[active].id) }
  }

  if (models.length === 0) return hint ? <p className="cj-note cj-warn cj-small" role="status">{hint}</p> : null
  const label = models.find((m) => m.id === value)?.name ?? (value || 'Crew default')
  return (
    <div className="cj-model" ref={box}>
      <button
        type="button"
        className="cj-model-trigger"
        aria-label="Model"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-busy={busy}
        disabled={busy}
        onClick={() => { setOpen((o) => !o); setActive(Math.max(0, shown.findIndex((m) => m.id === value))) }}
      >
        {busy ? (
          <span className="cj-spin" aria-hidden="true"><LoaderCircle size={13} /></span>
        ) : (
          <Cpu size={13} aria-hidden="true" />
        )}
        <span className="cj-model-name">{label}</span>
        <ChevronDown size={12} aria-hidden="true" className="cj-model-chev" />
      </button>
      {open && (
        <div className="cj-model-menu" onKeyDown={keys}>
          <input
            type="text"
            autoFocus
            aria-label="Filter models"
            placeholder="Type to filter"
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setActive(0) }}
          />
          <ul role="listbox" aria-label="Models" className="cj-model-list">
            {shown.map((m, i) => (
              <li
                key={m.id}
                role="option"
                aria-selected={m.id === value}
                data-active={i === active}
                className="cj-model-row"
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(m.id)}
              >
                <span className="cj-model-check">{m.id === value && <Check size={13} aria-hidden="true" />}</span>
                <span className="cj-model-text">
                  <span className="cj-model-title">{m.name}</span>
                  {m.name !== m.id && <span className="cj-model-id">{m.id}</span>}
                </span>
              </li>
            ))}
            {shown.length === 0 && <li className="cj-model-empty">No model matches.</li>}
          </ul>
          <div className="cj-model-foot">Saved for new builds too</div>
        </div>
      )}
      {note && <span className="cj-error cj-small">{note}</span>}
    </div>
  )
}
