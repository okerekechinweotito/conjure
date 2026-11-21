import { useRef, useState } from 'react'
import { useNavigate } from '@kirocrew/app-sdk'
import { ApiError, api } from './api'
import { Spinner } from './Spinner'
import { ThemedLabel } from './ThemedLabel'
import type { BuildEntry } from './types'
import { useDialogKeys } from './useDialogKeys'

interface HandOff {
  mode?: string
  appPageRoute?: string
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
  const box = useRef<HTMLDivElement>(null)
  useDialogKeys(box, true, onClose, !busy)

  async function run(path: string, body: unknown = {}) {
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<{ handOff?: HandOff }>(path, body)
      if (r.handOff?.mode === 'watch' && r.handOff.appPageRoute) {
        // Only the owner can press Uninstall. Open the app's page; Conjure watches and finishes on its own.
        onDone()
        navigate(r.handOff.appPageRoute)
      } else if (r.handOff) setHandOff(r.handOff)
      else onDone()
    } catch (e) {
      setError(e instanceof ApiError ? { text: e.message, commands: e.body.commands as string[] | undefined } : { text: 'Something went wrong.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div ref={box} role="dialog" aria-modal="true" aria-labelledby="cj-uninstall-title" className="cj-panel cj-stack cj-dialog">
      <h3 id="cj-uninstall-title" className="cj-dialog-title">
        <ThemedLabel name="uninstall" />
        <span className="cj-dialog-app">{build.appName}</span>
      </h3>
      {handOff ? (
        <div className="cj-stack cj-tight">
          <p className="cj-note">Only you, the owner, can uninstall apps in Crew. Do this, then press Done:</p>
          <ol className="cj-steps">
            {handOff.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <pre>{handOff.commands.join('\n')}</pre>
          <div className="cj-actions">
            <button className="cj-secondary cj-small" onClick={() => navigate('/apps/library')}>
              Open Apps → Library
            </button>
            <button className="cj-primary cj-small cj-with-icon" disabled={busy} aria-busy={busy} onClick={() => run(`/builds/${build.id}/uninstall/confirm`)}>
              {busy && <Spinner />}
              Done
            </button>
          </div>
        </div>
      ) : (
        <div className="cj-stack cj-tight">
          <dl className="cj-facts">
            <dt>App</dt>
            <dd>{installed ? 'Opens its page in Crew; you press Uninstall there, app data kept' : 'Marked as removed (not installed)'}</dd>
            <dt>Source</dt>
            {deleteSource ? <dd className="cj-warn">Deleted. This cannot be undone.</dd> : <dd>Kept, with the build report</dd>}
          </dl>
          <label className="cj-row cj-small">
            <input type="checkbox" checked={deleteSource} onChange={(e) => setDeleteSource(e.target.checked)} />
            Also delete the source
          </label>
          <div className="cj-actions">
            <button className="cj-danger-fill cj-small cj-with-icon" disabled={busy} aria-busy={busy} onClick={() => run(`/builds/${build.id}/uninstall`, { deleteSource })}>
              {busy && <Spinner />}
              <ThemedLabel name="uninstall" compact />
            </button>
            <button className="cj-secondary cj-small cj-go" onClick={onClose}>
              Keep it
            </button>
          </div>
        </div>
      )}
      {error && (
        <div role="alert" className="cj-error cj-stack cj-tight">
          <p className="cj-note cj-error">{error.text}</p>
          {error.commands && <pre>{error.commands.join('\n')}</pre>}
        </div>
      )}
    </div>
  )
}
