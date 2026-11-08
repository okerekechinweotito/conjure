import { useEffect, useState } from 'react'
import { Copy, FolderOpen, Pencil, Trash2, X } from 'lucide-react'
import { ApiError, api } from './api'
import { NAMES } from './names'
import { ThemedLabel } from './ThemedLabel'
import type { BuildEntry } from './types'
import { UninstallDialog } from './UninstallDialog'

interface Props {
  builds: BuildEntry[]
  onOpen: (id: string) => void
  refresh: () => void
  // Row actions show only for the open build, to keep the list short.
  selected?: string | null
}

const STATUS_TEXT: Record<string, string> = {
  running: 'Working', waiting_user: 'Waiting for you', passed: 'Passed', failed: 'Failed',
  cancelled: 'Cancelled', installed: 'Installed',
}

const UNINSTALL_LABEL = `${NAMES.uninstall.themed} (${NAMES.uninstall.plain})`

type Preset = { label: string; path: string }

const PICK_POLLS = 200 // a little over the backend's 180 s dialog timeout at 1 s per poll
let pickPollMs = 1000
// Tests shorten the poll interval.
export function setPickPollMs(ms: number) {
  pickPollMs = ms
}

// The app goes into its own folder inside the one the user picked.
// If the picked folder is already named after the app, use it as is (no night-watch/night-watch).
export function copyTarget(folder: string, build: BuildEntry): string {
  const base = folder.trim().replace(/\/+$/, '')
  const name = build.appName ?? build.id
  return base.split('/').pop() === name ? base : `${base}/${name}`
}

type Panel = { kind: 'change' | 'copy' | 'uninstall' | 'delete'; build: BuildEntry } | null

export function PastBuilds({ builds, onOpen, refresh, selected = null }: Props) {
  const [panel, setPanel] = useState<Panel>(null)
  const [text, setText] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [presets, setPresets] = useState<Preset[]>([])
  const [picking, setPicking] = useState(false)
  const [suggestion, setSuggestion] = useState<string | null>(null)

  async function submit(exact?: string) {
    if (!panel) return
    setMessage(null)
    setSuggestion(null)
    try {
      if (panel.kind === 'change') {
        const r = await api.post<{ build: BuildEntry }>(`/builds/${panel.build.id}/change`, { description: text })
        onOpen(r.build.id)
      } else if (panel.kind === 'copy') {
        const r = await api.post<{ copiedTo: string }>(`/builds/${panel.build.id}/copy`, { target: exact ?? copyTarget(text, panel.build) })
        setMessage(`Copied to ${r.copiedTo}`)
      }
      setPanel(null)
      setText('')
      refresh()
    } catch (e) {
      // A folder with files in it is never overwritten; offer the next free name instead.
      if (e instanceof ApiError && e.code === 'target_exists' && typeof e.body.suggestion === 'string') setSuggestion(e.body.suggestion)
      setMessage(e instanceof ApiError ? e.message : 'Something went wrong.')
    }
  }

  // Folder choices for Copy: the system folder dialog, plus one-click common places.
  useEffect(() => {
    if (panel?.kind !== 'copy' || presets.length) return
    api.get<{ presets: Preset[] }>('/folders/presets').then((r) => setPresets(r.presets ?? [])).catch(() => undefined)
  }, [panel, presets.length])

  async function chooseFolder() {
    setPicking(true)
    setMessage(null)
    try {
      // The dialog runs in the background (Crew ends backend requests after 30 s); poll for the answer.
      type Pick = { pending?: boolean; path?: string; cancelled?: boolean; unsupported?: boolean }
      let r = await api.post<Pick>('/folders/pick')
      for (let i = 0; r.pending && i < PICK_POLLS; i++) {
        await new Promise((ok) => setTimeout(ok, pickPollMs))
        r = await api.get<Pick>('/folders/pick')
      }
      if (r.path) setText(r.path)
      else if (r.unsupported) setMessage('This computer has no folder dialog Conjure can open. Pick a place below or type a path.')
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : 'Could not open the folder dialog.')
    } finally {
      setPicking(false)
    }
  }

  async function remove() {
    if (!panel) return
    setMessage(null)
    try {
      await api.post(`/builds/${panel.build.id}/delete`)
      setPanel(null)
      refresh()
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : 'Something went wrong.')
    }
  }

  const finished = (b: BuildEntry) => b.status === 'passed' || b.status === 'installed'

  return (
    <section className="cj-stack cj-tight" aria-labelledby="cj-past-builds">
      <h2 id="cj-past-builds" className="cj-small">
        <ThemedLabel name="pastBuilds" />
      </h2>
      {builds.length === 0 ? (
        <p className="cj-muted cj-small">Nothing built yet.</p>
      ) : (
        <ul className="cj-builds">
          {builds.map((b) => (
            <li key={b.id} className="cj-card" data-selected={selected === b.id}>
              <button className="cj-build" aria-current={selected === b.id ? 'true' : undefined} onClick={() => onOpen(b.id)}>
                <strong>{b.appName ?? b.id}</strong>
                <span className="cj-muted cj-small">
                  {b.status === 'removed' ? <ThemedLabel name="removed" /> : STATUS_TEXT[b.status] ?? b.status}
                  {b.version ? ` · ${b.version}` : ''}
                </span>
              </button>
              <div className="cj-icons">
                {finished(b) && (
                  <>
                    <button className="cj-icon" aria-label="Change this app" data-tip="Change this app" onClick={() => { setPanel({ kind: 'change', build: b }); setText('') }}>
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button className="cj-icon" aria-label="Copy source" data-tip="Copy the source to a folder" onClick={() => { setPanel({ kind: 'copy', build: b }); setText('') }}>
                      <Copy size={14} aria-hidden="true" />
                    </button>
                  </>
                )}
                {b.status === 'cancelled' && (
                  <button className="cj-icon cj-error" aria-label="Delete this build" data-tip="Delete this build" onClick={() => setPanel({ kind: 'delete', build: b })}>
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
                {b.status !== 'removed' && b.status !== 'running' && b.status !== 'cancelled' && b.appName && (
                  <button className="cj-icon cj-error" aria-label={UNINSTALL_LABEL} data-tip={UNINSTALL_LABEL} onClick={() => setPanel({ kind: 'uninstall', build: b })}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {panel?.kind === 'delete' && (
        <div className="cj-stack cj-tight" role="dialog" aria-label="Delete build">
          <span className="cj-small">Delete the cancelled build {panel.build.appName ?? panel.build.id}? Its files in Conjure are removed. This cannot be undone.</span>
          <div className="cj-row">
            <button className="cj-primary cj-small" onClick={remove}>Yes, delete it</button>
            <button className="cj-secondary" onClick={() => setPanel(null)}>Keep it</button>
          </div>
        </div>
      )}
      {panel?.kind === 'copy' && (
        <div className="cj-stack cj-tight" role="dialog" aria-label="Copy source">
          <span className="cj-small">Copy {panel.build.appName} into:</span>
          <div className="cj-folders">
            <button className="cj-primary cj-small cj-with-icon" disabled={picking} onClick={chooseFolder}>
              <FolderOpen size={14} aria-hidden="true" /> {picking ? 'Waiting for you…' : 'Choose folder…'}
            </button>
            {presets.map((p) => (
              <button key={p.path} className="cj-chip" aria-pressed={text === p.path} onClick={() => setText(p.path)}>
                {p.label}
              </button>
            ))}
          </div>
          <input type="text" aria-label="Folder to copy to" placeholder="Or type a folder path" value={text} onChange={(e) => setText(e.target.value)} />
          {text.trim() && <span className="cj-muted cj-small">It will be copied to {copyTarget(text, panel.build)}</span>}
          <div className="cj-row">
            <button className="cj-primary cj-small" disabled={!text.trim()} onClick={() => submit()}>
              Copy
            </button>
            {suggestion && (
              <button className="cj-secondary cj-go" onClick={() => submit(suggestion)}>
                Copy to {suggestion.split('/').pop()} instead
              </button>
            )}
            <button className="cj-secondary" onClick={() => setPanel(null)}>
              Close
            </button>
          </div>
        </div>
      )}
      {panel && panel.kind === 'change' && (
        <div className="cj-row">
          <input
            type="text"
            aria-label={panel.kind === 'change' ? 'Describe the change' : 'Folder to copy to'}
            placeholder={panel.kind === 'change' ? 'What should change?' : '/Users/you/Projects/my-app'}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="cj-primary" disabled={!text.trim()} onClick={() => submit()}>
            {panel.kind === 'change' ? 'Plan the change' : 'Copy'}
          </button>
          <button className="cj-secondary" onClick={() => setPanel(null)}>
            Close
          </button>
        </div>
      )}
      {panel?.kind === 'uninstall' && (
        <UninstallDialog
          build={panel.build}
          installed={panel.build.status === 'installed'}
          onClose={() => setPanel(null)}
          onDone={() => { setPanel(null); refresh() }}
        />
      )}
      {message && <p role="status">{message}</p>}
    </section>
  )
}
