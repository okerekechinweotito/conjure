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
