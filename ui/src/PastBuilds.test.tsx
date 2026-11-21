import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { PastBuilds } from './PastBuilds'
import { mockFetch } from './test/fetch'
import type { BuildEntry } from './types'

const B = (over: Partial<BuildEntry>): BuildEntry => ({
  id: 'b-1', appName: 'night-watch', kind: 'new', status: 'installed', stage: 'install', createdAt: '', updatedAt: '', version: '0.1.0', ...over,
})

describe('PastBuilds', () => {
  it('shows a spinner on Banish while it waits for the backend', async () => {
    let finish: (r: Response) => void = () => undefined
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((ok) => { finish = ok })))
    render(<PastBuilds builds={[B({})]} onOpen={() => undefined} refresh={() => undefined} />)
    fireEvent.click(screen.getByRole('button', { name: 'Banish (Uninstall)' }))
    const banish = within(screen.getByRole('dialog')).getByRole('button', { name: 'Banish (Uninstall)' })
    expect(within(banish).queryByTestId('spinner')).toBeNull()
    fireEvent.click(banish)
    await waitFor(() => expect(within(banish).getByTestId('spinner')).toBeInTheDocument())
    expect(banish).toBeDisabled()
    expect(banish).toHaveAttribute('aria-busy', 'true')
    finish(new Response(JSON.stringify({ build: B({ status: 'removed' }) }), { status: 200, headers: { 'content-type': 'application/json' } }))
  })

  it('asks before removing, with delete source unticked', async () => {
    const calls = mockFetch({ 'POST /builds/b-1/uninstall': { build: B({ status: 'removed' }) } })
    const refresh = vi.fn()
    render(<PastBuilds builds={[B({})]} onOpen={() => undefined} refresh={refresh} selected="b-1" />)
    fireEvent.click(screen.getByRole('button', { name: /Banish/ }))
    expect(calls).toHaveLength(0)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent('you press Uninstall there, app data kept')
    expect(dialog).toHaveTextContent('Kept, with the build report')
    expect(screen.getByRole('checkbox', { name: 'Also delete the source' })).not.toBeChecked()
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Banish (Uninstall)' }))
    await waitFor(() => expect(calls[0]).toMatchObject({ path: '/builds/b-1/uninstall', body: { deleteSource: false } }))
    await waitFor(() => expect(refresh).toHaveBeenCalled())
  })

  it('ticking delete source warns and sends it', async () => {
    const calls = mockFetch({ 'POST /builds/b-1/uninstall': { build: B({ status: 'removed' }) } })
    render(<PastBuilds builds={[B({})]} onOpen={() => undefined} refresh={() => undefined} selected="b-1" />)
    fireEvent.click(screen.getByRole('button', { name: /Banish/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Also delete the source' }))
    expect(screen.getByText(/cannot be undone/)).toBeInTheDocument()
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Banish (Uninstall)' }))
    await waitFor(() => expect(calls[0].body).toEqual({ deleteSource: true }))
  })

  it('shows the owner hand-off for uninstall', async () => {
    mockFetch({ 'POST /builds/b-1/uninstall': { build: B({}), handOff: { steps: ['Open Apps → Library'], commands: ['kirocrew app uninstall night-watch'] } } })
    render(<PastBuilds builds={[B({})]} onOpen={() => undefined} refresh={() => undefined} selected="b-1" />)
    fireEvent.click(screen.getByRole('button', { name: /Banish/ }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Banish (Uninstall)' }))
    expect(await screen.findByText('kirocrew app uninstall night-watch')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument()
  })

  it('banished builds show Banished and offer no remove action', () => {
    render(<PastBuilds builds={[B({ status: 'removed' })]} onOpen={() => undefined} refresh={() => undefined} selected="b-1" />)
    expect(screen.getByText('Banished')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Banish/ })).toBeNull()
  })

  it('Change opens a change build', async () => {
    const calls = mockFetch({ 'POST /builds/b-1/change': { build: B({ id: 'b-2', status: 'running', kind: 'change' }) } })
    const onOpen = vi.fn()
    render(<PastBuilds builds={[B({ status: 'passed' })]} onOpen={onOpen} refresh={() => undefined} selected="b-1" />)
    fireEvent.click(screen.getByRole('button', { name: 'Change this app' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Describe the change' }), { target: { value: 'Add weekends' } })
    fireEvent.click(screen.getByRole('button', { name: 'Plan the change' }))
    await waitFor(() => expect(onOpen).toHaveBeenCalledWith('b-2'))
    expect(calls[0].body).toEqual({ description: 'Add weekends' })
  })

  it('Copy source posts the target folder', async () => {
    const calls = mockFetch({ 'POST /builds/b-1/copy': { copiedTo: '/tmp/x' }, 'GET /folders/presets': { presets: [{ label: 'Desktop', path: '/Users/me/Desktop' }] } })
    render(<PastBuilds builds={[B({ status: 'passed' })]} onOpen={() => undefined} refresh={() => undefined} selected="b-1" />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy source' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Folder to copy to' }), { target: { value: '/tmp/x' } })
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Copied to /tmp/x')
    expect(calls.find((c) => c.path === '/builds/b-1/copy')!.body).toEqual({ target: '/tmp/x/night-watch' })
  })

  it('a cancelled build can be deleted after a confirm', async () => {
    const calls = mockFetch({ 'POST /builds/b-1/delete': { deleted: 'b-1' } })
    const refresh = vi.fn()
    render(<PastBuilds builds={[B({ status: 'cancelled' })]} onOpen={() => undefined} refresh={refresh} selected="b-1" />)
    expect(screen.queryByRole('button', { name: /^Banish/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Delete this build' }))
    expect(calls).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete it' }))
    await waitFor(() => expect(calls[0].path).toBe('/builds/b-1/delete'))
    await waitFor(() => expect(refresh).toHaveBeenCalled())
  })

  it('icons carry a tooltip', () => {
    render(<PastBuilds builds={[B({ status: 'passed' })]} onOpen={() => undefined} refresh={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Copy source' })).toHaveAttribute('data-tip', 'Copy the source to a folder')
  })
})
