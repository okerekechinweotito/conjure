import { useEffect, useState } from 'react'
import { Cpu } from 'lucide-react'
import { api } from './api'

interface Model {
  id: string
  name: string
}

// Which model the Conjurer uses. With a build open it switches that build's session;
// either way the choice is saved for new builds.
export function ModelPicker({ buildId, current }: { buildId?: string; current?: string | null }) {
  const [models, setModels] = useState<Model[]>([])
  const [value, setValue] = useState(current ?? '')
  const [note, setNote] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api
      .get<{ models: Model[]; default: string }>('/models')
      .then((r) => {
        setModels(r.models ?? [])
        setValue((v) => v || current || r.default || '')
      })
      .catch(() => setModels([]))
  }, [current])

  async function change(model: string) {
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

  if (models.length === 0) return null
  return (
    <div className="cj-model">
      <label className="cj-row cj-small">
        <Cpu size={14} aria-hidden="true" />
        <span>Model</span>
        <select aria-label="Model" value={value} disabled={busy} onChange={(e) => change(e.target.value)}>
          {!value && <option value="">Crew default</option>}
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      {note && <span className="cj-error cj-small">{note}</span>}
    </div>
  )
}
