import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BuildView } from './BuildView'
import { STAGES } from './names'
import { stageState } from './StageTrack'
import { mockFetch } from './test/fetch'
import { sdkState } from './test/sdk'
import type { Build } from './types'

const PLAN = {
  name: 'night-watch', displayName: 'Night Watch', description: 'Digest',
  contributions: [{ ingredient: 'agent', label: 'build', summary: 'digest agent' }],
  permissions: [{ field: 'network', value: true, why: 'fetch', advisory: true }], notBuilt: [],
}

function build(over: Partial<Build> = {}): Build {
  return {
    id: 'b-1', appName: 'night-watch', kind: 'new', status: 'waiting_user', stage: 'plan', createdAt: '', updatedAt: 'u1',
    description: 'd', plan: PLAN as Build['plan'], fixRound: 0, slotKey: 'conjure-b-1', history: [],
    sourcePath: '/data/apps/night-watch', ...over,
  }
}

function view(b: Build, extra: Record<string, unknown> = {}) {
  return { build: b, findings: null, report: null, permissions: { api: [] }, pageRoute: '/apps/night-watch', ...extra }
}

const MSGS = { 'GET /builds/b-1/messages': { messages: [] } }

describe('BuildView', () => {
  beforeEach(() => {
    sdkState.navigated = []
  })

  it('renders stage states for each status', () => {
    expect(STAGES.map((_, i) => stageState(build({ stage: 'check', status: 'running' }), i))).toEqual(['done', 'done', 'current', 'todo', 'todo', 'todo'])
    expect(stageState(build({ stage: 'fix', status: 'failed' }), 3)).toBe('failed')
    expect(stageState(build({ stage: 'install', status: 'installed' }), 5)).toBe('done')
  })

  it('shows the plan with advisory notes and approves it', async () => {
    const calls = mockFetch({ ...MSGS, 'GET /builds/b-1': view(build()), 'POST /builds/b-1/approve': { build: build({ status: 'running', stage: 'generate' }) } })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    expect(await screen.findByText(/advisory: not enforced/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Approve plan' }))
    await waitFor(() => expect(calls.some((c) => c.path === '/builds/b-1/approve')).toBe(true))
  })

  it('hides install when the build failed', async () => {
    mockFetch({ ...MSGS, 'GET /builds/b-1': view(build({ status: 'failed', stage: 'report', failure: '2 error(s) remain' })) })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    expect(await screen.findByText('Stopped: 2 error(s) remain')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Install' })).toBeNull()
    expect(screen.queryByRole('button', { name: /install it/ })).toBeNull()
  })

  it('asks once, then shows a separate question on a name clash', async () => {
    const calls = mockFetch({
      ...MSGS,
      'GET /builds/b-1': view(build({ status: 'passed', stage: 'report' })),
      'POST /builds/b-1/install': (body) =>
        (body as { replaceExisting?: boolean }).replaceExisting
          ? { json: { build: build({ status: 'installed', stage: 'install' }) } }
          : { status: 409, json: { error: 'clash', code: 'name_clash' } },
    })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Yes, install it' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Yes, replace it' }))
    await waitFor(() => expect(calls.filter((c) => c.path === '/builds/b-1/install')).toHaveLength(2))
    expect(calls.filter((c) => c.path === '/builds/b-1/install')[1].body).toEqual({ replaceExisting: true })
  })

  it('shows the owner hand-off with the path, the App Store and Done', async () => {
    const hand = { mode: 'manual', verb: 'install', sourcePath: '/data/apps/night-watch', appStoreRoute: '/apps', steps: ['Open Apps'], commands: ['kirocrew app install /data/apps/night-watch'] }
    const calls = mockFetch({
      ...MSGS,
      'GET /builds/b-1': view(build({ status: 'passed', stage: 'report' })),
      'POST /builds/b-1/install': { build: build({ status: 'passed', stage: 'report' }), handOff: hand },
      'POST /builds/b-1/install/confirm': { build: build({ status: 'installed', stage: 'install' }) },
    })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Yes, install it' }))
    expect(await screen.findByText('/data/apps/night-watch')).toBeInTheDocument()
    const writeText = vi.fn(async () => undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    fireEvent.click(screen.getByRole('button', { name: 'Copy path and open the App Store' }))
    await waitFor(() => expect(sdkState.navigated).toEqual(['/apps']))
    expect(writeText).toHaveBeenCalledWith('/data/apps/night-watch')
    expect(screen.getByText(/Path copied/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(calls.some((c) => c.path === '/builds/b-1/install/confirm')).toBe(true))
  })

  it('Open app navigates to the page route once installed', async () => {
    mockFetch({ ...MSGS, 'GET /builds/b-1': view(build({ status: 'installed', stage: 'install' })) })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Open app' }))
    expect(sdkState.navigated).toEqual(['/apps/night-watch'])
  })

  it('declining shows copy-paste commands', async () => {
    mockFetch({ ...MSGS, 'GET /builds/b-1': view(build({ status: 'passed', stage: 'report' })) })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Not now' }))
    expect(screen.getByText(/kirocrew app enable night-watch/)).toBeInTheDocument()
  })

  it('polls while running and stops when done', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    let n = 0
    const calls = mockFetch({
      ...MSGS,
      'GET /builds/b-1': () => ({ json: view(build(n++ < 2 ? { status: 'running', stage: 'check' } : { status: 'passed', stage: 'report' })) }),
    })
    render(<BuildView buildId="b-1" onChanged={() => undefined} pollMs={50} />)
    await act(async () => { await vi.advanceTimersByTimeAsync(600) })
    const gets = calls.filter((c) => c.method === 'GET' && c.path === '/builds/b-1').length
    await act(async () => { await vi.advanceTimersByTimeAsync(600) })
    expect(calls.filter((c) => c.method === 'GET' && c.path === '/builds/b-1').length).toBe(gets)
    expect(gets).toBe(3)
    vi.useRealTimers()
  })

  it('shows questions with a one-click recommended answer', async () => {
    const q = build({ plan: null, questions: [{ question: 'Which days?', recommended: 'Weekdays' }] })
    const calls = mockFetch({ ...MSGS, 'GET /builds/b-1': view(q), 'POST /builds/b-1/messages': { build: build({ status: 'running' }) } })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    expect(await screen.findByText('Which days?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Use recommended: Weekdays' }))
    await waitFor(() => expect(calls.find((c) => c.path === '/builds/b-1/messages' && c.method === 'POST')?.body).toEqual({ text: 'Weekdays' }))
  })

  it('while a stage runs, chat sends are refused and nothing is posted', async () => {
    const calls = mockFetch({ ...MSGS, 'GET /builds/b-1': view(build({ status: 'running', stage: 'generate' })) })
    render(<BuildView buildId="b-1" onChanged={() => undefined} pollMs={100000} />)
    expect(await screen.findByText(/busy with this stage/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Embed send' }))
    await new Promise((r) => setTimeout(r, 20))
    expect(calls.some((c) => c.method === 'POST')).toBe(false)
  })

  it('embeds the build chat and routes planning replies through Conjure', async () => {
    const calls = mockFetch({ ...MSGS, 'GET /builds/b-1': view(build()), 'POST /builds/b-1/messages': { build: build({ status: 'running' }) } })
    render(<BuildView buildId="b-1" onChanged={() => undefined} />)
    expect(await screen.findByTestId('chat-embed')).toHaveAttribute('data-slot', 'conjure-b-1')
    fireEvent.click(screen.getByRole('button', { name: 'Embed send' }))
    await waitFor(() => expect(calls.find((c) => c.path === '/builds/b-1/messages')?.body).toEqual({ text: 'typed in embed' }))
    fireEvent.click(screen.getByRole('button', { name: /Open full chat/ }))
    expect(sdkState.navigated).toEqual(['/chat?sid=conjure-b-1'])
  })
})
