import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { BuilderPage } from './BuilderPage'
import { BASE_ROUTES, mockFetch } from './test/fetch'

describe('BuilderPage', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('picking a spell fills the form without starting a build', async () => {
    const calls = mockFetch(BASE_ROUTES)
    render(<BuilderPage />)
    fireEvent.click(await screen.findByText('Graveyard Shift'))
    fireEvent.click(screen.getByRole('button', { name: 'Edit parts' }))
    expect(screen.getByRole('textbox')).toHaveValue('Every weekday at 7:00, an agent writes a digest.')
    expect(screen.getByRole('checkbox', { name: /Agent/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Scheduled job/ })).toBeChecked()
    expect(calls.some((c) => c.method === 'POST')).toBe(false)
  })

  it('the user can edit the filled values before planning', async () => {
    const calls = mockFetch({ ...BASE_ROUTES, 'POST /builds': { build: { id: 'b-1', status: 'running' } } })
    render(<BuilderPage />)
    fireEvent.click(await screen.findByText('Graveyard Shift'))
    fireEvent.click(screen.getByRole('button', { name: 'Edit parts' }))
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Weekends only' } })
    fireEvent.click(screen.getByRole('checkbox', { name: /Scheduled job/ }))
    fireEvent.click(screen.getByRole('button', { name: /Divine/ }))
    await waitFor(() => expect(calls.find((c) => c.method === 'POST')).toBeTruthy())
    const body = calls.find((c) => c.method === 'POST')!.body as { description: string; selections: { ingredients: string[] }; spellId: string }
    expect(body.description).toBe('Weekends only')
    expect(body.selections.ingredients).toEqual(['agent'])
    expect(body.spellId).toBe('graveyard-shift')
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
    await screen.findByText('Graveyard Shift')
    fireEvent.click(screen.getByRole('button', { name: 'Edit parts' }))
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
    await screen.findByText('Graveyard Shift')
    expect(screen.getByText('Conjure decides')).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: /Agent/ })).toBeNull()
    fireEvent.click(screen.getByText('Graveyard Shift'))
    expect(screen.getByText(/Agent, Scheduled job/)).toBeInTheDocument()
  })

  it('allows planning with no selection', async () => {
    const calls = mockFetch({ ...BASE_ROUTES, 'POST /builds': { build: { id: 'b-2', status: 'running' } } })
    render(<BuilderPage />)
    await screen.findByText('Graveyard Shift')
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
    await screen.findByText('Graveyard Shift')
    fireEvent.click(screen.getByRole('button', { name: /Divine/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('busy with night-watch')
  })

  it('shows the stale docs banner with a sync action', async () => {
    mockFetch({ ...BASE_ROUTES, 'GET /docs/status': { stale: true, staleDays: 30, pages: [] } })
    render(<BuilderPage />)
    expect(await screen.findByRole('button', { name: 'Sync docs' })).toBeInTheDocument()
  })
})
