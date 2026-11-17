import { Fragment, useState } from 'react'
import { Spinner } from './Spinner'
import type { Plan } from './types'

interface Props {
  plan: Plan
  onApprove: (opts?: { rename?: string; asNewVersion?: boolean }) => void
  // Resolves true when the request was sent; the typed text is kept until then.
  onAskChanges: (text: string) => Promise<boolean> | void
  nameClash?: { choices: string[] } | null
  busy?: boolean
  // Which button started the call ('approve', 'rename', 'newVersion' or 'changes'): only it spins.
  busyKey?: string | null
}

const LABEL_CLASS: Record<string, string> = { build: 'cj-ok', unchecked: 'cj-warn', 'not built': 'cj-error' }

export function PlanCard({ plan, onApprove, onAskChanges, nameClash, busy, busyKey = null }: Props) {
  const [changes, setChanges] = useState('')
  const [rename, setRename] = useState('')
  return (
    <section className="cj-panel cj-stack" aria-label="Build plan">
      <h3>
        {plan.displayName} <span className="cj-muted">({plan.name})</span>
      </h3>
      <p>{plan.description}</p>
      <table>
        <thead>
          <tr>
            <th>Part</th>
            <th>Label</th>
            <th>What and why</th>
          </tr>
        </thead>
        <tbody>
          {plan.contributions.map((c, i) => (
            <tr key={i}>
              <td>{c.ingredient}</td>
              <td className={LABEL_CLASS[c.label]}>{c.label}</td>
              <td>
                {c.summary}
                {c.reason && <div className="cj-muted">{c.reason}</div>}
                {c.docRef && <code className="cj-muted">{c.docRef}</code>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <strong>Permissions it will declare</strong>
        {plan.permissions.length === 0 ? (
          <p className="cj-muted">None.</p>
        ) : (
          <ul>
            {plan.permissions.map((p, i) => (
              <li key={i}>
                <code>{p.field}</code>: {p.why}
                {p.advisory && <span className="cj-tag" style={{ marginLeft: 6 }}>advisory: not enforced by Crew yet</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {plan.notBuilt.length > 0 && (
        <div>
          <strong>Not built</strong>
          <ul>
            {plan.notBuilt.map((n, i) => (
              <li key={i}>
                {n.feature}: {n.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
      {plan.credentials && plan.credentials.length > 0 && (
        <div className="cj-stack cj-tight">
          <p className="cj-note cj-warn">You will supply:</p>
          <dl className="cj-facts">
            {plan.credentials.map((c) => (
              <Fragment key={c.name}>
                <dt>
                  <code>{c.name}</code>
                </dt>
                <dd>{c.where}</dd>
              </Fragment>
            ))}
          </dl>
        </div>
      )}
      {plan.suggestions && plan.suggestions.length > 0 && (
        <ul className="cj-muted">
          {plan.suggestions.map((s, i) => (
            <li key={i}>Suggestion: {s}</li>
          ))}
        </ul>
      )}
      {plan.filesToChange && plan.filesToChange.length > 0 && (
        <p>
          Files that will change: <code>{plan.filesToChange.join(', ')}</code>
          {plan.bump && <> (version bump: {plan.bump})</>}
        </p>
      )}
      {nameClash ? (
        <div role="alert" className="cj-stack">
          <p className="cj-warn">An app named {plan.name} already exists. Pick a new name, or make a new version of it.</p>
          <div className="cj-row">
            <input type="text" aria-label="New app name" value={rename} onChange={(e) => setRename(e.target.value)} placeholder="new-app-name" />
            <button className="cj-primary cj-with-icon" disabled={!rename || busy} aria-busy={busyKey === 'rename'} onClick={() => onApprove({ rename })}>
              {busyKey === 'rename' && <Spinner />}
              Use this name
            </button>
            <button className="cj-secondary cj-with-icon" disabled={busy} aria-busy={busyKey === 'newVersion'} onClick={() => onApprove({ asNewVersion: true })}>
              {busyKey === 'newVersion' && <Spinner />}
              Make a new version
            </button>
          </div>
        </div>
      ) : (
        <div className="cj-row">
          <button className="cj-primary cj-with-icon" disabled={busy} aria-busy={busyKey === 'approve'} onClick={() => onApprove()}>
            {busyKey === 'approve' && <Spinner />}
            Approve plan
          </button>
        </div>
      )}
      <div className="cj-row">
        <input type="text" aria-label="Ask for plan changes" value={changes} onChange={(e) => setChanges(e.target.value)} placeholder="Ask for changes to the plan" />
        <button className="cj-secondary cj-go cj-with-icon" disabled={!changes.trim() || busy} aria-busy={busyKey === 'changes'} onClick={async () => { const sent = changes; if ((await onAskChanges(sent)) !== false) setChanges((c) => (c === sent ? '' : c)) }}>
          {busyKey === 'changes' && <Spinner />}
          Ask for changes
        </button>
      </div>
    </section>
  )
}
