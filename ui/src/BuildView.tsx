import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, api } from './api'
import { ChatThread } from './ChatThread'
import { Findings } from './Findings'
import { InstallPanel } from './InstallPanel'
import { PlanCard } from './PlanCard'
import { ReportView } from './ReportView'
import { Spinner } from './Spinner'
import { StageTrack } from './StageTrack'
import type { BuildView as View } from './types'

export const POLL_MS = 2000

interface Props {
  buildId: string
  onChanged: () => void
  pollMs?: number
}

type Extra = { permissions?: Record<string, unknown>; pageRoute?: string | null }

// The open build: stages, plan, chat, findings, report and install, polled while it runs.
export function BuildView({ buildId, onChanged, pollMs = POLL_MS }: Props) {
  const [view, setView] = useState<(View & Extra) | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [clash, setClash] = useState<{ choices: string[] } | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const busy = busyKey !== null
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const load = useCallback(async () => {
    const v = await api.get<View & Extra>(`/builds/${buildId}`)
    setView(v)
    return v
  }, [buildId])

  useEffect(() => {
    let alive = true
    async function tick() {
      try {
        const v = await load()
        if (alive && v.build.status === 'running') timer.current = setTimeout(tick, pollMs)
        else if (alive) onChanged()
      } catch {
        if (alive) setError('Could not load this build.')
      }
    }
    tick()
    return () => {
      alive = false
      if (timer.current) clearTimeout(timer.current)
    }
  }, [load, pollMs, onChanged])

  // `key` names the button that started the call, so only that one shows the spinner.
  async function act(path: string, body: unknown = {}, key: string = path) {
    setBusyKey(key)
    setError(null)
    try {
      await api.post(path, body)
      setClash(null)
      const v = await load()
      if (v.build.status === 'running') timer.current = setTimeout(function again() {
        load().then((n) => { if (n.build.status === 'running') timer.current = setTimeout(again, pollMs); else onChanged() })
      }, pollMs)
    } catch (e) {
      if (e instanceof ApiError && e.code === 'name_exists') setClash({ choices: (e.body.choices as string[]) ?? [] })
      else setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusyKey(null)
    }
  }

  if (!view) return <section className="cj-main cj-panel">{error ?? 'Loading the build…'}</section>
  const b = view.build
  const planning = b.stage === 'plan' && b.status === 'waiting_user'
  const finished = (b.status === 'passed' || b.status === 'installed') && b.stage !== 'plan'
  const working = b.status === 'running' && !view.findings

  return (
    <>
    <div className="cj-main cj-stack" aria-label="Current build">
      <div className="cj-panel cj-stack cj-fixed">
        <div className="cj-row" style={{ justifyContent: 'space-between' }}>
          <strong>{b.appName ?? 'New app'}</strong>
          <div className="cj-row">
            {(b.status === 'running' || b.status === 'waiting_user') && (
              <button className="cj-secondary cj-cancel cj-with-icon" disabled={busy} aria-busy={busyKey === 'cancel'} onClick={() => act(`/builds/${b.id}/cancel`, {}, 'cancel')}>
                {busyKey === 'cancel' && <Spinner />}
                Cancel build
              </button>
            )}
            {b.status === 'failed' && (b.failure ?? '').includes('did not finish') && (
              <button className="cj-secondary cj-with-icon" disabled={busy} aria-busy={busyKey === 'retry'} onClick={() => act(`/builds/${b.id}/retry`, {}, 'retry')}>
                {busyKey === 'retry' && <Spinner />}
                Try again
              </button>
            )}
          </div>
        </div>
        <StageTrack build={b} />
        {b.failure && <p className="cj-error">Stopped: {b.failure}</p>}
        {b.status === 'cancelled' && <p className="cj-muted">Cancelled. Files were kept; nothing was installed.</p>}
        {error && (
          <p role="alert" className="cj-error">
            {error}
          </p>
        )}
      </div>
      {planning && b.plan && (
        <PlanCard
          plan={b.plan}
          busy={busy}
          busyKey={busyKey}
          nameClash={clash}
          onApprove={(opts) => act(`/builds/${b.id}/approve`, opts ?? {}, opts?.rename ? 'rename' : opts?.asNewVersion ? 'newVersion' : 'approve')}
          onAskChanges={(text) => act(`/builds/${b.id}/messages`, { text }, 'changes')}
        />
      )}
      {planning && b.planErrors && b.planErrors.length > 0 && (
        <section className="cj-panel cj-error">
          The plan did not match the schema: {b.planErrors.join('; ')}
        </section>
      )}
      {working && <p className="cj-panel cj-muted">Working on it. The chat on the right shows each step.</p>}
      {finished && (
        <InstallPanel build={b} permissions={view.permissions ?? {}} pageRoute={view.pageRoute} onChanged={() => { load(); onChanged() }} />
      )}
      {view.findings && !planning && (!finished || view.findings.findings.length > 0) && (
        <Findings findings={view.findings.findings} round={view.findings.round} />
      )}
      {view.report && <ReportView report={view.report} pact={view.pact} />}
    </div>
    <ChatThread
      buildId={b.id}
      slotKey={b.slotKey}
      version={b.updatedAt}
      canReply={planning}
      questions={b.questions}
      model={b.model}
      busy={b.status === 'running'}
      onReply={(text) => act(`/builds/${b.id}/messages`, { text })}
    />
    </>
  )
}
