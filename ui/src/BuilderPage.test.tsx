import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { BuilderPage } from './BuilderPage'
import { BASE_ROUTES, mockFetch } from './test/fetch'

describe('BuilderPage', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('a spell fills the form, and plans on every OS with no Runs on choice', async () => {
    const calls = mockFetch({ ...BASE_ROUTES, 'POST /builds': { build: { id: 'b-1', status: 'running' } } })
    render(<BuilderPage />)
    fireEvent.click(await screen.findByText('Graveyard Shift'))
    expect(screen.getByRole('textbox')).toHaveValue('Every weekday at 7:00, an agent writes a digest.')
    fireEvent.click(screen.getByRole('button', { name: 'Edit parts' }))
    expect(screen.queryByRole('checkbox', { name: 'Windows' })).toBeNull()
    expect(screen.getByRole('checkbox', { name: /Scheduled job/ })).toBeChecked()
    fireEvent.click(screen.getByRole('checkbox', { name: /Scheduled job/ }))
    fireEvent.click(screen.getByRole('button', { name: /Divine/ }))
    await waitFor(() => expect(calls.find((c) => c.method === 'POST')).toBeTruthy())
    const body = calls.find((c) => c.method === 'POST')!.body as { selections: { ingredients: string[]; os: string[] }; spellId: string }
    expect(body.selections.ingredients).toEqual(['agent'])
    expect(body.selections.os).toEqual(['macos', 'linux', 'windows'])
    expect(body.spellId).toBe('graveyard-shift')
  })

  it('reopens the build you had open after you leave and come back', async () => {
    const mem = new Map<string, string>([['conjure.openBuild', 'b-2']])
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) },
    })
    mockFetch({
      ...BASE_ROUTES,
      'GET /builds': {
        builds: [
          { id: 'b-1', appName: 'one', status: 'passed', updatedAt: 't' },
          { id: 'b-2', appName: 'two', status: 'passed', updatedAt: 't' },
        ],
      },
    })
    let opened = ''
    render(<BuilderPage renderBuild={(id) => { opened = id; return null }} />)
    await waitFor(() => expect(opened).toBe('b-2'))
    expect(mem.get('conjure.openBuild')).toBe('b-2')
  })

  it('banished builds leave the Crypt', async () => {
    mockFetch({
      ...BASE_ROUTES,
      'GET /builds': {
        builds: [
          { id: 'b-1', appName: 'gone-app', status: 'removed', updatedAt: 't' },
          { id: 'b-2', appName: 'kept-app', status: 'passed', updatedAt: 't' },
        ],
      },
    })
    let seen: string[] = []
    render(<BuilderPage renderCrypt={(builds) => { seen = builds.map((b) => b.appName ?? b.id); return null }} />)
    await waitFor(() => expect(seen).toEqual(['kept-app']))
  })

  it('shows Options before the parts list', async () => {
    mockFetch(BASE_ROUTES)
    const { container } = render(<BuilderPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Edit parts' }))
    await screen.findByRole('checkbox', { name: /Agent/ })
    const html = container.innerHTML
    expect(html.indexOf('Managed by')).toBeLessThan(html.indexOf('Let Conjure decide'))
  })

  it('selecting a file-menu action selects the backend and says why', async () => {
    mockFetch(BASE_ROUTES)
    render(<BuilderPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Edit parts' }))
    fireEvent.click(await screen.findByRole('checkbox', { name: /File-menu action/ }))
    expect(screen.getByRole('checkbox', { name: /^Backend/ })).toBeChecked()
    expect(screen.getByText('Added: File-menu action needs a backend')).toBeInTheDocument()
  })

  it('the Locked Cupboard starts closed with nothing ticked, and warns when used', async () => {
    mockFetch(BASE_ROUTES)
    const { container } = render(<BuilderPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Edit parts' }))
    await screen.findByRole('checkbox', { name: /Agent/ })
    const details = container.querySelector('details')!
    expect(details.open).toBe(false)
    const box = screen.getByRole('checkbox', { name: /Self-managed app/ })
    expect(box).not.toBeChecked()
    expect(screen.getByText('not fully checked')).toBeInTheDocument()
    fireEvent.click(box)
    expect(screen.getByRole('note')).toHaveTextContent(/cannot start your program/)
  })

  it('hides the part picker behind a summary until Edit parts', async () => {
    mockFetch(BASE_ROUTES)
    render(<BuilderPage />)
    expect(await screen.findByText('Conjure decides')).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: /Agent/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Edit parts' }))
    fireEvent.click(await screen.findByRole('checkbox', { name: /Agent/ }))
    expect(screen.queryByText('Conjure decides')).toBeNull()
  })

  it('allows planning with no selection', async () => {
    const calls = mockFetch({ ...BASE_ROUTES, 'POST /builds': { build: { id: 'b-2', status: 'running' } } })
    render(<BuilderPage />)
    await screen.findByText('Conjure decides')
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Something spooky' } })
    fireEvent.click(screen.getByRole('button', { name: /Divine/ }))
    await waitFor(() => expect(calls.some((c) => c.method === 'POST')).toBe(true))
  })

  it('a busy cauldron names the running build', async () => {
    mockFetch({
      ...BASE_ROUTES,
      'POST /builds': { status: 409, json: { error: 'busy', code: 'busy', running: { id: 'b-9', appName: 'night-watch' } } },
    })
    render(<BuilderPage />)
    await screen.findByText('Conjure decides')
    fireEvent.click(screen.getByRole('button', { name: /Divine/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('busy with night-watch')
  })

  it('shows the stale docs banner with a sync action', async () => {
    mockFetch({ ...BASE_ROUTES, 'GET /docs/status': { stale: true, staleDays: 30, pages: [] } })
    render(<BuilderPage />)
    expect(await screen.findByRole('button', { name: 'Sync docs' })).toBeInTheDocument()
  })
})
