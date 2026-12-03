import { Fragment, useEffect, useState } from 'react'
import { useNavigate } from '@kirocrew/app-sdk'
import { ApiError, api } from './api'
import { STAGES } from './names'
import { Spinner } from './Spinner'
import { ThemedLabel } from './ThemedLabel'
import type { Build } from './types'

interface HandOff {
  mode: 'manual'
  verb: 'install' | 'uninstall'
  sourcePath: string
  appStoreRoute: string
  steps: string[]
  commands: string[]
  enableOnly?: boolean // installed already; only the owner's trust-and-enable step is left
  sync?: boolean // a changed app that is installed; only the owner's Sync in Apps → Library is left
  policyNote?: string // why `kirocrew app enable` is refused from a terminal, and the setting that lifts it
}

// The saved install hand-off on the build, if any (it survives leaving the page).
export function savedHandOff(build: Build): HandOff | null {
  const h = build.handOff as HandOff | null | undefined
  return h && h.verb === 'install' && build.status === 'passed' ? h : null
}

interface Props {
  build: Build
  permissions: Record<string, unknown>
  pageRoute?: string | null
  onChanged: () => void
}

const INSTALL = STAGES[5]
// Same words as backend/install.py POLICY_NOTE, for the "Not now" commands.
const TERMINAL_NOTE =
  'From a terminal, `kirocrew app enable` is refused until you trust the app in the dashboard ("third-party app execution is disabled"). Trust it in Apps → Library instead. `kirocrew config set agent.apps_allow_third_party true` lifts this for every third-party app, so their code runs without asking.'

// Show `backticked` parts of a note as code.
export function withCode(text: string) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>))
}

// A permission value in plain words: lists joined, true/false as Yes/No.
export function permissionText(v: unknown): string {
  if (Array.isArray(v)) return v.length ? v.join(', ') : 'None'
  if (v === true) return 'Yes'
  if (v === false) return 'No'
  if (v && typeof v === 'object') return Object.keys(v).length ? JSON.stringify(v) : 'None'
  return String(v)
}

// The Library lists only the apps Crew knew about when its window loaded, so an app
// installed from Conjure's backend is missing until a reload. Go there, then reload.
export function openFresh(navigate: (path: string) => void, route: string) {
  navigate(route)
  window.setTimeout(() => window.location.reload(), 50)
}

// One question, then install. Crew lets only the owner install apps, so when Conjure
// cannot do it, this shows the source path, a button to the App Store, and the commands.
export function InstallPanel({ build, permissions, pageRoute, onChanged }: Props) {
  const navigate = useNavigate()
  const [declined, setDeclined] = useState(false)
  const [clash, setClash] = useState(false)
  const [handOff, setHandOff] = useState<HandOff | null>(() => savedHandOff(build))
  // A reload of the build (polling, coming back to the page) brings the saved hand-off back.
  const saved = savedHandOff(build)
  useEffect(() => {
    if (saved) setHandOff((h) => h ?? saved)
  }, [saved])
  const [error, setError] = useState<{ text: string; commands?: string[] } | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const busy = busyKey !== null
  const [copied, setCopied] = useState(false)

  if (build.status === 'failed' || build.status === 'cancelled') return null
  const installed = build.status === 'installed'
  const commands = [`kirocrew app install ${build.sourcePath}`, `kirocrew app enable ${build.appName}`, `kirocrew app dev ${build.appName}`]

  // `key` names the button that started the call, so only that one shows the spinner.
  async function run(path: string, body: unknown = {}, key: string = path) {
    setBusyKey(key)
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
      setBusyKey(null)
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
        <div className="cj-stack cj-tight">
          <p className="cj-note">
            {handOff.sync
              ? `${build.appName} changed. Crew asks you, the owner, to Sync it in the Library. No uninstall is needed. Do this, then press Done:`
              : handOff.enableOnly
                ? `${build.appName} is installed. Crew asks you, the owner, to trust a new app before it runs. Do this, then press Done:`
                : `Only you, the owner, can ${handOff.verb} apps in Crew. Do this, then press Done:`}
          </p>
          <ol className="cj-steps">
            {handOff.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          {!handOff.enableOnly && !handOff.sync && (
            <dl className="cj-facts">
              <dt>Path</dt>
              <dd>
                <code>{handOff.sourcePath}</code>
              </dd>
            </dl>
          )}
          <div className="cj-actions">
            {handOff.enableOnly || handOff.sync ? (
              <button className="cj-primary cj-small" onClick={() => openFresh(navigate, handOff.appStoreRoute)}>
                Open Apps → Library
              </button>
            ) : (
              <button
                className="cj-primary cj-small"
                onClick={async () => {
                  await copy(handOff.sourcePath)
                  openFresh(navigate, handOff.appStoreRoute)
                }}
              >
                Copy path and open the App Store
              </button>
            )}
            <button className="cj-secondary cj-small cj-go cj-with-icon" disabled={busy} aria-busy={busyKey === 'done'} onClick={() => run(`/builds/${build.id}/${handOff.verb}/confirm`, {}, 'done')}>
              {busyKey === 'done' && <Spinner />}
              Done
            </button>
          </div>
          {copied && <p className="cj-note cj-ok">Path copied. Paste it in Sources → Install from a local directory.</p>}
          <details>
            <summary className="cj-small">Or use a terminal on the Crew host</summary>
            <pre className="cj-cmds">{handOff.commands.join('\n')}</pre>
            {handOff.policyNote && <p className="cj-note cj-warn">{withCode(handOff.policyNote)}</p>}
          </details>
        </div>
      ) : declined ? (
        <div className="cj-stack cj-tight">
          <p className="cj-note">No problem. To install it later, run:</p>
          <pre className="cj-cmds">{commands.join('\n')}</pre>
          <p className="cj-note cj-warn">{withCode(TERMINAL_NOTE)}</p>
        </div>
      ) : clash ? (
        <div role="alert" className="cj-stack cj-tight">
          <dl className="cj-facts">
            <dt>App</dt>
            <dd>
              <code>{build.appName}</code>
            </dd>
            <dt>Problem</dt>
            <dd className="cj-warn">An app with this name is already installed</dd>
          </dl>
          <div className="cj-actions">
            <button className="cj-primary cj-small cj-with-icon" disabled={busy} aria-busy={busyKey === 'replace'} onClick={() => run(`/builds/${build.id}/install`, { replaceExisting: true }, 'replace')}>
              {busyKey === 'replace' && <Spinner />}
              Yes, replace it
            </button>
            <button className="cj-secondary cj-small" onClick={() => { setClash(false); setDeclined(true) }}>
              No, keep the installed one
            </button>
          </div>
        </div>
      ) : (
        <div className="cj-stack cj-tight">
          <p className="cj-note">Install and enable this app now?</p>
          <dl className="cj-facts">
            <dt>App</dt>
            <dd>
              <code>{build.appName}</code>
            </dd>
            {Object.keys(permissions).length === 0 ? (
              <>
                <dt>Permissions</dt>
                <dd>None</dd>
              </>
            ) : (
              Object.entries(permissions).map(([k, v]) => (
                <Fragment key={k}>
                  <dt>{k}</dt>
                  <dd>{permissionText(v)}</dd>
                </Fragment>
              ))
            )}
          </dl>
          <div className="cj-actions">
            <button className="cj-primary cj-small cj-with-icon" disabled={busy} aria-busy={busyKey === 'install'} onClick={() => run(`/builds/${build.id}/install`, {}, 'install')}>
              {busyKey === 'install' && <Spinner />}
              Yes, install it
            </button>
            <button className="cj-secondary cj-small" onClick={() => setDeclined(true)}>
              Not now
            </button>
          </div>
        </div>
      )}
      {error && (
        <div role="alert" className="cj-error cj-stack cj-tight">
          <p className="cj-note cj-error">{error.text}</p>
          {error.commands && <pre className="cj-cmds">{error.commands.join('\n')}</pre>}
        </div>
      )}
    </section>
  )
}
