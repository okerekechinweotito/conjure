import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { BuildView } from './BuildView'
import { BuilderPage } from './BuilderPage'
import { UninstallDialog } from './UninstallDialog'
import { BASE_ROUTES, mockFetch } from './test/fetch'
import type { Build, BuildEntry } from './types'

const PLAN = {
  name: 'night-watch', displayName: 'Night Watch', description: 'Digest',
  contributions: [{ ingredient: 'agent', label: 'build', summary: 'digest agent' }], permissions: [], notBuilt: [],
}

function build(over: Partial<Build> = {}): Build {
  return {
    id: 'b-1', appName: 'night-watch', kind: 'new', status: 'passed', stage: 'report', createdAt: '', updatedAt: 'u1',
    description: 'd', plan: PLAN as Build['plan'], fixRound: 0, slotKey: 'conjure-b-1', history: [],
    sourcePath: '/data/apps/night-watch', ...over,
  }
}

const view = (b: Build) => ({ build: b, findings: null, report: null, permissions: { api: [] }, pageRoute: null })

describe('edge cases from the bug hunt', () => {
  it('loads a finished build once, even when the parent passes a new onChanged every render', async () => {
    const calls = mockFetch({ 'GET /builds/b-1': view(build()), 'GET /builds/b-1/messages': { messages: [] } })
    function Parent() {
      const [n, setN] = useState(0)
      return <BuildView buildId="b-1" onChanged={() => setN(n + 1)} pollMs={5} />
    }
    render(<Parent />)
    await screen.findAllByText('night-watch')
    await new Promise((ok) => setTimeout(ok, 80))
    expect(calls.filter((c) => c.path === '/builds/b-1').length).toBe(1)
  })

  it('keeps polling a running build after one failed request', async () => {
    let n = 0
    mockFetch({
      'GET /builds/b-1/messages': { messages: [] },
      'GET /builds/b-1': () => {
        n++
        if (n === 2) return { status: 500, json: { error: 'blip' } }
        return { json: view(build(n >= 3 ? {} : { status: 'running', stage: 'check' })) }
      },
    })
    render(<BuildView buildId="b-1" onChanged={() => undefined} pollMs={5} />)
    await waitFor(() => expect(n).toBeGreaterThanOrEqual(3))
  })

  it('a corrupt seen-builds value does not crash the page', async () => {
    const mem = new Map<string, string>([['conjure.seenPassed', 'null']])
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) },
    })
    mockFetch({ ...BASE_ROUTES, 'GET /builds': { builds: [{ id: 'b-1', appName: 'one', status: 'passed', updatedAt: 't' }] } })
    render(<BuilderPage renderBuild={() => null} renderCrypt={(builds) => <p>{builds.map((b) => b.appName).join(',')}</p>} />)
    expect(await screen.findByText('one')).toBeInTheDocument()
  })

  it('Escape closes the uninstall dialog', () => {
    let closed = false
    const entry = { id: 'b-1', appName: 'night-watch', status: 'installed', updatedAt: 't' } as BuildEntry
    render(<UninstallDialog build={entry} installed onClose={() => { closed = true }} onDone={() => undefined} />)
    expect(document.activeElement?.closest('[role="dialog"]')).not.toBeNull()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(closed).toBe(true)
  })
})

describe('Optimize prompt in Your Incantation', () => {
  it('rewrites the text, shows the overlay while it runs, and never plans', async () => {
    const { DescriptionBox } = await import('./DescriptionBox')
    let release: () => void = () => undefined
    const calls = mockFetch({ 'POST /optimize': () => ({ json: { optimized: 'A clear prompt', changed: true } }) })
    const gate = new Promise<void>((ok) => { release = ok })
    const real = globalThis.fetch
    globalThis.fetch = (async (...a: Parameters<typeof fetch>) => { await gate; return real(...a) }) as typeof fetch
    let text = 'todo app'
    let planned = false
    const { rerender } = render(<DescriptionBox value={text} onChange={(t) => { text = t }} onPlan={() => { planned = true }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Optimize prompt' }))
    expect(await screen.findByText('Optimizing prompt…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel optimizing' })).toBeInTheDocument()
    release()
    await waitFor(() => expect(text).toBe('A clear prompt'))
    rerender(<DescriptionBox value={text} onChange={(t) => { text = t }} onPlan={() => { planned = true }} />)
    expect(screen.queryByText('Optimizing prompt…')).toBeNull()
    expect(planned).toBe(false)
    expect(calls[0].body).toEqual({ prompt: 'todo app' })
  })

  it('Cancel keeps the typed text and drops the answer', async () => {
    const { DescriptionBox } = await import('./DescriptionBox')
    mockFetch({ 'POST /optimize': { optimized: 'Changed', changed: true } })
    const real = globalThis.fetch
    let release: () => void = () => undefined
    const gate = new Promise<void>((ok) => { release = ok })
    globalThis.fetch = (async (...a: Parameters<typeof fetch>) => { await gate; return real(...a) }) as typeof fetch
    let text = 'keep me'
    render(<DescriptionBox value={text} onChange={(t) => { text = t }} onPlan={() => undefined} />)
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', shiftKey: true, metaKey: true })
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel optimizing' }))
    release()
    await new Promise((ok) => setTimeout(ok, 30))
    expect(text).toBe('keep me')
  })

  it('a failure keeps the text and says so', async () => {
    const { DescriptionBox, OPTIMIZE_FAILED } = await import('./DescriptionBox')
    mockFetch({ 'POST /optimize': { status: 502, json: { error: 'no', code: 'optimize_failed' } } })
    let text = 'keep me'
    render(<DescriptionBox value={text} onChange={(t) => { text = t }} onPlan={() => undefined} />)
    fireEvent.click(screen.getByRole('button', { name: 'Optimize prompt' }))
    expect(await screen.findByText(OPTIMIZE_FAILED)).toBeInTheDocument()
    expect(text).toBe('keep me')
  })
})

describe('Banish waits for the owner instead of asking for Done', () => {
  it('opens the app page when Crew says only the owner can uninstall', async () => {
    const { sdkState } = await import('./test/sdk')
    sdkState.navigated = []
    mockFetch({
      'POST /builds/b-1/uninstall': {
        build: {}, handOff: { mode: 'watch', verb: 'uninstall', appPageRoute: '/apps/detail/night-watch', commands: [] },
      },
    })
    let done = false
    const entry = { id: 'b-1', appName: 'night-watch', status: 'installed', updatedAt: 't' } as BuildEntry
    render(<UninstallDialog build={entry} installed onClose={() => undefined} onDone={() => { done = true }} />)
    fireEvent.click(screen.getByRole('button', { name: /Banish/ }))
    await waitFor(() => expect(sdkState.navigated).toContain('/apps/detail/night-watch'))
    expect(done).toBe(true)
    expect(screen.queryByRole('button', { name: 'Done' })).toBeNull()
  })

  it('a waiting card shows the state, the app page link and Stop waiting', async () => {
    const { PastBuilds } = await import('./PastBuilds')
    const calls = mockFetch({ 'POST /builds/b-1/uninstall/stop': { build: {} } })
    const entry = { id: 'b-1', appName: 'night-watch', status: 'installed', updatedAt: 't', awaiting: 'uninstall' } as BuildEntry
    render(<PastBuilds builds={[entry]} onOpen={() => undefined} refresh={() => undefined} selected="b-1" />)
    expect(screen.getByText('Waiting for Uninstall')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Banish/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Stop waiting' }))
    await waitFor(() => expect(calls.some((c) => c.path === '/builds/b-1/uninstall/stop')).toBe(true))
  })
})

describe('the Crypt shows one card per app', () => {
  it('collapses builds of one app into its newest, without version numbers', async () => {
    const { PastBuilds, collapseByApp } = await import('./PastBuilds')
    const builds = [
      { id: 'b-1', appName: 'haunted-ports', status: 'removed', createdAt: '2026-11-17T03:05:39Z', updatedAt: 't', version: '0.1.0' },
      { id: 'b-2', appName: 'haunted-ports', status: 'installed', createdAt: '2026-11-17T03:21:25Z', updatedAt: 't', version: '0.1.2' },
      { id: 'b-3', appName: null, status: 'failed', createdAt: '2026-11-18T00:00:00Z', updatedAt: 't' },
    ] as BuildEntry[]
    const cards = collapseByApp(builds)
    expect(cards.map((c) => c.id)).toEqual(['b-3', 'b-2'])
    expect(cards[1].ids).toEqual(['b-2', 'b-1'])
    render(<PastBuilds builds={builds} onOpen={() => undefined} refresh={() => undefined} selected="b-1" />)
    expect(screen.getAllByText('haunted-ports')).toHaveLength(1)
    expect(screen.queryByText(/0\.1\.2/)).toBeNull()
  })
})
