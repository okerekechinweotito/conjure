import { useState } from 'react'
import { useNavigate } from '@kirocrew/app-sdk'
import { ApiError, api } from './api'
import { STAGES } from './names'
import { ThemedLabel } from './ThemedLabel'
import type { Build } from './types'

interface HandOff {
  mode: 'manual'
  verb: 'install' | 'uninstall'
  sourcePath: string
  appStoreRoute: string
  steps: string[]
  commands: string[]
}

interface Props {
  build: Build
  permissions: Record<string, unknown>
  pageRoute?: string | null
  onChanged: () => void
}

const INSTALL = STAGES[5]

// One question, then install. Crew lets only the owner install apps, so when Conjure
// cannot do it, this shows the source path, a button to the App Store, and the commands.
export function InstallPanel({ build, permissions, pageRoute, onChanged }: Props) {
  const navigate = useNavigate()
  const [asked, setAsked] = useState(false)
  const [declined, setDeclined] = useState(false)
  const [clash, setClash] = useState(false)
  const [handOff, setHandOff] = useState<HandOff | null>(null)
  const [error, setError] = useState<{ text: string; commands?: string[] } | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  if (build.status === 'failed' || build.status === 'cancelled') return null
  const installed = build.status === 'installed'
  const commands = [`kirocrew app install ${build.sourcePath}`, `kirocrew app enable ${build.appName}`, `kirocrew app dev ${build.appName}`]

  async function run(path: string, body: unknown = {}) {
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<{ handOff?: HandOff }>(path, body)
      setHandOff(r.handOff ?? null)
      setClash(false)
      onChanged()
    } catch (e) {
      if (e instanceof ApiError && e.code === 'name_clash') setClash(true)
      else if (e instanceof ApiError) setError({ text: e.message, commands: e.body.commands as string[] | undefined })
      else setError({ text: 'Something went wrong.' })
    } finally {
      setBusy(false)
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard?.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false) // clipboard blocked: the path stays visible beside the button
    }
  }

  return (
    <section className="cj-panel cj-stack cj-fixed" aria-label="Install">
      <h3>
        <ThemedLabel themed={INSTALL.themed} plain={INSTALL.plain} />
      </h3>
      {installed ? (
        <div className="cj-row">
          <span className="cj-ok">Installed and enabled.</span>
          {pageRoute && (
            <button className="cj-primary" onClick={() => navigate(pageRoute)}>
              Open app
            </button>
          )}
        </div>
      ) : handOff ? (
        <div className="cj-stack">
          <p>Crew lets only you, the owner, {handOff.verb} apps. Do this, then press Done:</p>
          <ol>
            {handOff.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <div className="cj-row">
            <code>{handOff.sourcePath}</code>
            <button
              className="cj-primary"
              onClick={async () => {
                await copy(handOff.sourcePath)
                navigate(handOff.appStoreRoute)
              }}
            >
              Copy path and open the App Store
            </button>
            {copied && <span className="cj-ok">Path copied. Paste it in Sources → Install from a local directory.</span>}
          </div>
          <details>
            <summary>Or use a terminal on the Crew host</summary>
            <pre>{handOff.commands.join('\n')}</pre>
          </details>
          <button className="cj-primary" disabled={busy} onClick={() => run(`/builds/${build.id}/${handOff.verb}/confirm`)}>
            Done
          </button>
        </div>
      ) : declined ? (
        <div className="cj-stack">
          <p>No problem. To install it later, run:</p>
          <pre>{commands.join('\n')}</pre>
        </div>
      ) : clash ? (
        <div role="alert" className="cj-stack">
          <p className="cj-warn">An app named {build.appName} is already installed. Replace it?</p>
          <div className="cj-row">
            <button className="cj-primary" disabled={busy} onClick={() => run(`/builds/${build.id}/install`, { replaceExisting: true })}>
              Yes, replace it
            </button>
            <button className="cj-secondary" onClick={() => { setClash(false); setDeclined(true) }}>
              No, keep the installed one
            </button>
          </div>
        </div>
      ) : (
        <div className="cj-stack">
          <p>Install and enable {build.appName} now? It declares these permissions:</p>
          <pre>{JSON.stringify(permissions, null, 2)}</pre>
          <div className="cj-row">
            <button className="cj-primary" disabled={busy || asked} onClick={() => { setAsked(true); run(`/builds/${build.id}/install`) }}>
              Yes, install it
            </button>
            <button className="cj-secondary" onClick={() => setDeclined(true)}>
              Not now
            </button>
          </div>
        </div>
      )}
      {error && (
        <div role="alert" className="cj-error cj-stack">
          <p>{error.text}</p>
          {error.commands && <pre>{error.commands.join('\n')}</pre>}
        </div>
      )}
    </section>
  )
}
