import { useState } from 'react'
import { Copy, Pencil, Trash2 } from 'lucide-react'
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

type Panel = { kind: 'change' | 'copy' | 'uninstall'; build: BuildEntry } | null

export function PastBuilds({ builds, onOpen, refresh, selected = null }: Props) {
  const [panel, setPanel] = useState<Panel>(null)
  const [text, setText] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  async function submit() {
    if (!panel) return
    setMessage(null)
    try {
      if (panel.kind === 'change') {
        const r = await api.post<{ build: BuildEntry }>(`/builds/${panel.build.id}/change`, { description: text })
        onOpen(r.build.id)
      } else if (panel.kind === 'copy') {
        const r = await api.post<{ copiedTo: string }>(`/builds/${panel.build.id}/copy`, { target: text })
        setMessage(`Copied to ${r.copiedTo}`)
      }
      setPanel(null)
      setText('')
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
                    <button className="cj-icon" aria-label="Change this app" title="Change this app" onClick={() => { setPanel({ kind: 'change', build: b }); setText('') }}>
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button className="cj-icon" aria-label="Copy source" title="Copy source" onClick={() => { setPanel({ kind: 'copy', build: b }); setText('') }}>
                      <Copy size={14} aria-hidden="true" />
                    </button>
                  </>
                )}
                {b.status !== 'removed' && b.status !== 'running' && b.appName && (
                  <button className="cj-icon cj-error" aria-label={UNINSTALL_LABEL} title={UNINSTALL_LABEL} onClick={() => setPanel({ kind: 'uninstall', build: b })}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {panel && panel.kind !== 'uninstall' && (
        <div className="cj-row">
          <input
            type="text"
            aria-label={panel.kind === 'change' ? 'Describe the change' : 'Folder to copy to'}
            placeholder={panel.kind === 'change' ? 'What should change?' : '/Users/you/Projects/my-app'}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="cj-primary" disabled={!text.trim()} onClick={submit}>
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
