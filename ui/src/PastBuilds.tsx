import { useState } from 'react'
import { ApiError, api } from './api'
import { ThemedLabel } from './ThemedLabel'
import type { BuildEntry } from './types'
import { UninstallDialog } from './UninstallDialog'

interface Props {
  builds: BuildEntry[]
  onOpen: (id: string) => void
  refresh: () => void
}

const STATUS_TEXT: Record<string, string> = {
  running: 'Working', waiting_user: 'Waiting for you', passed: 'Passed', failed: 'Failed',
  cancelled: 'Cancelled', installed: 'Installed',
}

type Panel = { kind: 'change' | 'copy' | 'uninstall'; build: BuildEntry } | null

export function PastBuilds({ builds, onOpen, refresh }: Props) {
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
    <section className="cj-panel cj-stack" aria-labelledby="cj-past-builds">
      <h2 id="cj-past-builds">
        <ThemedLabel name="pastBuilds" />
      </h2>
      {builds.length === 0 ? (
        <p className="cj-muted">Nothing built yet. Pick a starter idea or describe an app above.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>App</th>
              <th>Status</th>
              <th>Version</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {builds.map((b) => (
              <tr key={b.id}>
                <td>{b.appName ?? b.id}</td>
                <td>{b.status === 'removed' ? <ThemedLabel name="removed" /> : STATUS_TEXT[b.status] ?? b.status}</td>
                <td>{b.version ?? ''}</td>
                <td className="cj-row">
                  <button className="cj-secondary" onClick={() => onOpen(b.id)}>
                    Open
                  </button>
                  {finished(b) && (
                    <>
                      <button className="cj-secondary" onClick={() => { setPanel({ kind: 'change', build: b }); setText('') }}>
                        Change this app
                      </button>
                      <button className="cj-secondary" onClick={() => { setPanel({ kind: 'copy', build: b }); setText('') }}>
                        Copy source
                      </button>
                    </>
                  )}
                  {b.status !== 'removed' && b.status !== 'running' && b.appName && (
                    <button className="cj-secondary" onClick={() => setPanel({ kind: 'uninstall', build: b })}>
                      <ThemedLabel name="uninstall" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
