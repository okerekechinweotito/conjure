import { useState } from 'react'
import { useNavigate } from '@kirocrew/app-sdk'
import { ApiError, api } from './api'
import { ThemedLabel } from './ThemedLabel'
import type { BuildEntry } from './types'

interface HandOff {
  steps: string[]
  commands: string[]
}

interface Props {
  build: BuildEntry
  installed: boolean
  onClose: () => void
  onDone: () => void
}

// Confirm before removing an app Conjure built. Deleting the source is a separate, unticked choice.
export function UninstallDialog({ build, installed, onClose, onDone }: Props) {
  const navigate = useNavigate()
  const [deleteSource, setDeleteSource] = useState(false)
  const [busy, setBusy] = useState(false)
  const [handOff, setHandOff] = useState<HandOff | null>(null)
  const [error, setError] = useState<{ text: string; commands?: string[] } | null>(null)

  async function run(path: string, body: unknown = {}) {
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<{ handOff?: HandOff }>(path, body)
      if (r.handOff) setHandOff(r.handOff)
      else onDone()
    } catch (e) {
      setError(e instanceof ApiError ? { text: e.message, commands: e.body.commands as string[] | undefined } : { text: 'Something went wrong.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="cj-uninstall-title" className="cj-panel cj-stack">
      <h3 id="cj-uninstall-title">
        <ThemedLabel name="uninstall" /> {build.appName}?
      </h3>
      {handOff ? (
        <div className="cj-stack">
          <p>Crew lets only you, the owner, uninstall apps. Do this, then press Done:</p>
          <ol>
            {handOff.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <div className="cj-row">
            <button className="cj-secondary" onClick={() => navigate('/apps/library')}>
              Open Apps → Library
            </button>
          </div>
          <pre>{handOff.commands.join('\n')}</pre>
          <button className="cj-primary" disabled={busy} onClick={() => run(`/builds/${build.id}/uninstall/confirm`)}>
            Done
          </button>
        </div>
      ) : (
        <div className="cj-stack">
          <p className="cj-nowrap">This will {installed ? 'uninstall' : 'mark'}:</p>
          <ul>
            {installed ? <li>{build.appName} from Crew, keeping its app data</li> : <li>{build.appName} as removed (it is not installed)</li>}
            {deleteSource ? <li className="cj-warn">and delete its source folder; this cannot be undone</li> : <li>and keep its source folder and build report</li>}
          </ul>
          <label className="cj-row">
            <input type="checkbox" checked={deleteSource} onChange={(e) => setDeleteSource(e.target.checked)} />
            Also delete the source
          </label>
          <div className="cj-row">
            <button className="cj-primary" disabled={busy} onClick={() => run(`/builds/${build.id}/uninstall`, { deleteSource })}>
              Yes, remove it
            </button>
            <button className="cj-secondary" onClick={onClose}>
              Keep it
            </button>
          </div>
        </div>
      )}
      {error && (
        <div role="alert" className="cj-error">
          <p>{error.text}</p>
          {error.commands && <pre>{error.commands.join('\n')}</pre>}
        </div>
      )}
    </div>
  )
}
