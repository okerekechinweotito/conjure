import { useEffect, useRef, useState } from 'react'
import { CircleOff, Copy, ExternalLink, FolderOpen, Pencil, Trash2, Type, X } from 'lucide-react'
import { useNavigate } from '@kirocrew/app-sdk'
import { ApiError, api } from './api'
import { NAMES } from './names'
import { Spinner } from './Spinner'
import { useDialogKeys } from './useDialogKeys'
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

// One card per app: the newest build stands for the app (requirement 17.10). Builds that never
// got a name (stopped in Divine) keep their own card. ``ids`` lists every build the card covers.
export function collapseByApp(builds: BuildEntry[]): Array<BuildEntry & { ids: string[] }> {
  const newest = (a: BuildEntry, b: BuildEntry) => (b.createdAt || '').localeCompare(a.createdAt || '')
  const out: Array<BuildEntry & { ids: string[] }> = []
  const byName = new Map<string, BuildEntry & { ids: string[] }>()
  for (const b of [...builds].sort(newest)) {
    if (!b.appName) {
      out.push({ ...b, ids: [b.id] })
      continue
    }
    const card = byName.get(b.appName)
    if (card) card.ids.push(b.id)
    else {
      const c = { ...b, ids: [b.id] }
      byName.set(b.appName, c)
      out.push(c)
    }
  }
  return out
}

type Panel = { kind: 'change' | 'rename' | 'copy' | 'uninstall' | 'delete'; build: BuildEntry } | null

// The name a card shows: the display name, or the id for builds that have none yet.
export function shownName(b: BuildEntry): string {
  return (b.displayName || '').trim() || b.appName || b.id
}

export function PastBuilds({ builds, onOpen, refresh, selected = null }: Props) {
  const [panel, setPanel] = useState<Panel>(null)
  const [text, setText] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [presets, setPresets] = useState<Preset[]>([])
  const [picking, setPicking] = useState(false)
  const [suggestion, setSuggestion] = useState<string | null>(null)
  const [working, setWorking] = useState(false)

  async function submit(exact?: string) {
    if (!panel) return
    setMessage(null)
    setSuggestion(null)
    setWorking(true)
    try {
      if (panel.kind === 'change') {
        const r = await api.post<{ build: BuildEntry }>(`/builds/${panel.build.id}/change`, { description: text })
        onOpen(r.build.id)
      } else if (panel.kind === 'rename') {
        const r = await api.post<{ build: BuildEntry }>(`/builds/${panel.build.id}/rename`, { displayName: text })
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
    } finally {
      setWorking(false)
    }
  }

  // Folder choices for Copy: the system folder dialog, plus one-click common places.
  useEffect(() => {
    if (panel?.kind !== 'copy' || presets.length) return
    api.get<{ presets: Preset[] }>('/folders/presets').then((r) => setPresets(r.presets ?? [])).catch(() => undefined)
  }, [panel, presets.length])

  const dialog = useRef<HTMLDivElement>(null)
  useDialogKeys(dialog, !!panel && panel.kind !== 'uninstall', () => setPanel(null), !working)

  // A folder pick belongs to the Copy dialog that started it: closing it or opening another
  // panel (or leaving the page) drops the answer instead of writing it into the wrong box.
  const pickToken = useRef(0)
  useEffect(() => {
    pickToken.current++
    setPicking(false)
    return () => {
      pickToken.current++
    }
  }, [panel])

  async function chooseFolder() {
    const mine = ++pickToken.current
    setPicking(true)
    setMessage(null)
    try {
      // The dialog runs in the background (Crew ends backend requests after 30 s); poll for the answer.
      type Pick = { pending?: boolean; path?: string; cancelled?: boolean; unsupported?: boolean }
      let r = await api.post<Pick>('/folders/pick')
      for (let i = 0; r.pending && i < PICK_POLLS && mine === pickToken.current; i++) {
        await new Promise((ok) => setTimeout(ok, pickPollMs))
        r = await api.get<Pick>('/folders/pick')
      }
      if (mine !== pickToken.current) return
      if (r.path) setText(r.path)
      else if (r.unsupported) setMessage('This computer has no folder dialog Conjure can open. Pick a place below or type a path.')
    } catch (e) {
      if (mine === pickToken.current) setMessage(e instanceof ApiError ? e.message : 'Could not open the folder dialog.')
    } finally {
      if (mine === pickToken.current) setPicking(false)
    }
  }

  async function remove() {
    if (!panel) return
    setMessage(null)
    setWorking(true)
    try {
      await api.post(`/builds/${panel.build.id}/delete`)
      setPanel(null)
      refresh()
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : 'Something went wrong.')
    } finally {
      setWorking(false)
    }
  }

  const finished = (b: BuildEntry) => (b.status === 'passed' || b.status === 'installed') && b.awaiting !== 'uninstall'
  const navigate = useNavigate()
  const [stopping, setStopping] = useState<string | null>(null)
  async function stopWaiting(b: BuildEntry) {
    setStopping(b.id)
    try {
      await api.post(`/builds/${b.id}/uninstall/stop`)
      refresh()
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : 'Could not stop waiting.')
    } finally {
      setStopping(null)
    }
  }

  return (
    <section className="cj-stack cj-tight" aria-labelledby="cj-past-builds">
      <h2 id="cj-past-builds" className="cj-small">
        <ThemedLabel name="pastBuilds" />
      </h2>
      {builds.length === 0 ? (
        <p className="cj-muted cj-small">Nothing built yet.</p>
      ) : (
        <ul className="cj-builds">
          {collapseByApp(builds).map((b) => (
            <li key={b.id} className="cj-card" data-selected={!!selected && b.ids.includes(selected)}>
              <button className="cj-build" aria-current={selected && b.ids.includes(selected) ? 'true' : undefined} onClick={() => onOpen(b.id)}>
                <strong>{shownName(b)}</strong>
                {b.appName && shownName(b) !== b.appName && <span className="cj-muted cj-small">{b.appName}</span>}
                <span className="cj-muted cj-small">
                  {b.awaiting === 'uninstall' ? (
                    <span className="cj-row cj-tight-row"><Spinner size={12} /> Waiting for Uninstall</span>
                  ) : b.status === 'removed' ? <ThemedLabel name="removed" /> : STATUS_TEXT[b.status] ?? b.status}
                </span>
              </button>
              <div className="cj-icons">
                {finished(b) && (
                  <>
                    <button className="cj-icon" aria-label="Change this app" data-tip="Change this app" onClick={() => { setPanel({ kind: 'change', build: b }); setText('') }}>
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button className="cj-icon" aria-label="Rename" data-tip="Rename this app" onClick={() => { setPanel({ kind: 'rename', build: b }); setText(shownName(b)) }}>
                      <Type size={14} aria-hidden="true" />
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
                {b.awaiting === 'uninstall' && b.appName && (
                  <>
                    <button className="cj-icon" aria-label="Open app page" data-tip="Open the app's page to press Uninstall" onClick={() => navigate(`/apps/detail/${encodeURIComponent(b.appName!)}`)}>
                      <ExternalLink size={14} aria-hidden="true" />
                    </button>
                    <button className="cj-icon" aria-label="Stop waiting" data-tip="Stop waiting; keep the app" disabled={stopping !== null} aria-busy={stopping === b.id} onClick={() => stopWaiting(b)}>
                      {stopping === b.id ? <Spinner size={14} /> : <CircleOff size={14} aria-hidden="true" />}
                    </button>
                  </>
                )}
                {b.awaiting !== 'uninstall' && b.status !== 'removed' && b.status !== 'running' && b.status !== 'cancelled' && b.appName && (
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
        <div ref={dialog} className="cj-stack cj-dialog" role="dialog" aria-modal="true" aria-label="Delete build">
          <h3 className="cj-dialog-title">
            Delete build
            <span className="cj-dialog-app">{shownName(panel.build)}</span>
          </h3>
          <dl className="cj-facts">
            <dt>Status</dt>
            <dd>Cancelled</dd>
            <dt>Files</dt>
            <dd>Removed from Conjure</dd>
            <dt>Undo</dt>
            <dd className="cj-warn">Not possible. This cannot be undone.</dd>
          </dl>
          <div className="cj-actions">
            <button className="cj-danger-fill cj-small cj-with-icon" disabled={working} aria-busy={working} onClick={remove}>
              {working && <Spinner />}
              Yes, delete it
            </button>
            <button className="cj-secondary cj-small cj-go" onClick={() => setPanel(null)}>Keep it</button>
          </div>
        </div>
      )}
      {panel?.kind === 'copy' && (
        <div ref={dialog} className="cj-stack cj-dialog" role="dialog" aria-modal="true" aria-label="Copy source">
          <h3 className="cj-dialog-title">
            Copy source
            <span className="cj-dialog-app">{shownName(panel.build)}</span>
          </h3>
          <p className="cj-note">Pick a folder. The app gets its own folder inside it.</p>
          <div className="cj-folders">
            <button className="cj-primary cj-small cj-with-icon" disabled={picking} aria-busy={picking} onClick={chooseFolder}>
              {picking ? <Spinner /> : <FolderOpen size={14} aria-hidden="true" />} {picking ? 'Waiting for you…' : 'Choose folder…'}
            </button>
            {presets.map((p) => (
              <button key={p.path} className="cj-chip" aria-pressed={text === p.path} onClick={() => setText(p.path)}>
                {p.label}
              </button>
            ))}
          </div>
          <input type="text" aria-label="Folder to copy to" placeholder="Or type a folder path" value={text} onChange={(e) => setText(e.target.value)} />
          {text.trim() && (
            <dl className="cj-facts">
              <dt>To</dt>
              <dd>
                <code>{copyTarget(text, panel.build)}</code>
              </dd>
            </dl>
          )}
          <div className="cj-actions">
            <button className="cj-primary cj-small cj-with-icon" disabled={!text.trim() || working} aria-busy={working} onClick={() => submit()}>
              {working && <Spinner />}
              Copy
            </button>
            {suggestion && (
              <button className="cj-secondary cj-small cj-go cj-with-icon" disabled={working} aria-busy={working} onClick={() => submit(suggestion)}>
                {working && <Spinner />}
                Copy to {suggestion.split('/').pop()} instead
              </button>
            )}
            <button className="cj-secondary cj-small" onClick={() => setPanel(null)}>
              Close
            </button>
          </div>
        </div>
      )}
      {panel?.kind === 'change' && (
        <div ref={dialog} className="cj-stack cj-dialog" role="dialog" aria-modal="true" aria-label="Change this app">
          <h3 className="cj-dialog-title">
            Change this app
            <span className="cj-dialog-app">{shownName(panel.build)}</span>
          </h3>
          <p className="cj-note">Say what should change. You see a new plan before anything is written.</p>
          <input type="text" aria-label="Describe the change" placeholder="What should change?" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="cj-actions">
            <button className="cj-primary cj-small cj-with-icon" disabled={!text.trim() || working} aria-busy={working} onClick={() => submit()}>
              {working && <Spinner />}
              Plan the change
            </button>
            <button className="cj-secondary cj-small" onClick={() => setPanel(null)}>
              Close
            </button>
          </div>
        </div>
      )}
      {panel?.kind === 'rename' && (
        <div ref={dialog} className="cj-stack cj-dialog" role="dialog" aria-modal="true" aria-label="Rename this app">
          <h3 className="cj-dialog-title">
            Rename this app
            <span className="cj-dialog-app">{shownName(panel.build)}</span>
          </h3>
          <input type="text" aria-label="New name" placeholder="New name" maxLength={60} value={text} onChange={(e) => setText(e.target.value)} />
          <dl className="cj-facts">
            <dt>Changes</dt>
            <dd>Name in the sidebar, page title and README</dd>
            <dt>App id</dt>
            <dd>
              <code>{panel.build.appName}</code> stays, so data and install are kept
            </dd>
            <dt>Next</dt>
            <dd>You approve a plan, then Sync in Apps → Library</dd>
          </dl>
          <div className="cj-actions">
            <button className="cj-primary cj-small cj-with-icon" disabled={!text.trim() || text.trim() === shownName(panel.build) || working} aria-busy={working} onClick={() => submit()}>
              {working && <Spinner />}
              Plan the rename
            </button>
            <button className="cj-secondary cj-small" onClick={() => setPanel(null)}>
              Close
            </button>
          </div>
        </div>
      )}
      {panel?.kind === 'uninstall' && (
        <UninstallDialog
          build={panel.build}
          installed={panel.build.status === 'installed'}
          onClose={() => setPanel(null)}
          onDone={() => { setPanel(null); refresh() }}
          onCopyFirst={() => { setPanel({ kind: 'copy', build: panel.build }); setText('') }}
        />
      )}
      {message && <p role="status">{message}</p>}
    </section>
  )
}
