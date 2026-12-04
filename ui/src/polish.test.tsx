import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BuilderPage, needsYou } from './BuilderPage'
import { ModelPicker, setModelRetryMs } from './ModelPicker'
import { PastBuilds, copyTarget, setPickPollMs } from './PastBuilds'
import { BASE_ROUTES, mockFetch } from './test/fetch'
import { sdkState } from './test/sdk'
import type { BuildEntry } from './types'

const B = (over: Partial<BuildEntry>): BuildEntry => ({
  id: 'b-1', appName: 'night-watch', kind: 'new', status: 'passed', stage: 'report', createdAt: '', updatedAt: '', version: '0.1.0', ...over,
})

describe('Kitchen polish', () => {
  it('clicking a picked spell again, or clearing its text, undoes it', async () => {
    mockFetch(BASE_ROUTES)
    render(<BuilderPage />)
    const chip = await screen.findByText('Grave Serpent')
    fireEvent.click(chip)
    expect(screen.getByRole('textbox')).not.toHaveValue('')
    fireEvent.click(chip)
    expect(screen.getByRole('textbox')).toHaveValue('')
    expect(screen.getByText('Conjure decides')).toBeInTheDocument()
    fireEvent.click(chip)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } })
    // Emptying the box unpicks the spell but keeps its parts.
    expect(screen.queryByText('Conjure decides')).toBeNull()
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('a passed build stops counting on the badge once opened', () => {
    const list = [B({ id: 'b-1', status: 'passed', updatedAt: 't1' }), B({ id: 'b-2', status: 'waiting_user' })]
    expect(needsYou(list, {})).toBe(2)
    expect(needsYou(list, { 'b-1': 't1' })).toBe(1)
    expect(needsYou(list, { 'b-1': 't0' })).toBe(2) // it changed since you looked
  })

  it('Copy does not nest a folder already named after the app', () => {
    expect(copyTarget('/Users/me/night-watch/', B({}))).toBe('/Users/me/night-watch')
    expect(copyTarget('/Users/me/Desktop', B({}))).toBe('/Users/me/Desktop/night-watch')
  })

  it('a folder with files offers the next free name', async () => {
    const calls = mockFetch({
      'GET /folders/presets': { presets: [] },
      'POST /builds/b-1/copy': (body) =>
        (body as { target: string }).target.endsWith('-2')
          ? { json: { copiedTo: '/d/night-watch-2' } }
          : { status: 409, json: { error: '/d/night-watch already has files in it.', code: 'target_exists', suggestion: '/d/night-watch-2' } },
    })
    render(<PastBuilds builds={[B({})]} onOpen={() => undefined} refresh={() => undefined} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy source' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Folder to copy to' }), { target: { value: '/d' } })
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Copy to night-watch-2 instead' }))
    await waitFor(() => expect(calls.filter((c) => c.path === '/builds/b-1/copy').map((c) => (c.body as { target: string }).target)).toEqual(['/d/night-watch', '/d/night-watch-2']))
  })

  it('the folder dialog answer is polled for', async () => {
    setPickPollMs(5)
    let n = 0
    mockFetch({
      'GET /folders/presets': { presets: [] },
      'POST /folders/pick': { pending: true },
      'GET /folders/pick': () => ({ json: n++ < 2 ? { pending: true } : { path: '/Users/me/Code' } }),
    })
    render(<PastBuilds builds={[B({})]} onOpen={() => undefined} refresh={() => undefined} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy source' }))
    fireEvent.click(screen.getByRole('button', { name: /Choose folder/ }))
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Folder to copy to' })).toHaveValue('/Users/me/Code'))
  })

  it('deleting the open build goes back to New app', async () => {
    let builds = [B({ id: 'b-9', status: 'cancelled' })]
    mockFetch({ ...BASE_ROUTES, 'GET /builds': () => ({ json: { builds } }), 'POST /builds/b-9/delete': () => { builds = []; return { json: { deleted: 'b-9' } } } })
    render(
      <BuilderPage
        renderBuild={(id) => <p>open {id}</p>}
        renderCrypt={(list, onOpen, refresh, sel) => <PastBuilds builds={list} onOpen={onOpen} refresh={refresh} selected={sel} />}
      />,
    )
    fireEvent.click(await screen.findByText('night-watch'))
    expect(screen.getByText('open b-9')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete this build' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete it' }))
    await waitFor(() => expect(screen.queryByText('open b-9')).toBeNull())
    expect(screen.getByText('Conjure decides')).toBeInTheDocument()
  })

  it('the sidebar badge counts builds that need you', async () => {
    mockFetch({ ...BASE_ROUTES, 'GET /builds': { builds: [B({ status: 'waiting_user', id: 'b-2' }), B({}), B({ id: 'b-3', status: 'installed' })] } })
    render(<BuilderPage />)
    await waitFor(() => expect(sdkState.badge).toBe(2))
  })

  it('Copy uses the folder dialog and copies into a folder named after the app', async () => {
    const calls = mockFetch({
      'GET /folders/presets': { presets: [{ label: 'Desktop', path: '/Users/me/Desktop' }] },
      'POST /folders/pick': { path: '/Users/me/Projects' },
      'POST /builds/b-1/copy': { copiedTo: '/Users/me/Projects/night-watch' },
    })
    render(<PastBuilds builds={[B({})]} onOpen={() => undefined} refresh={() => undefined} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy source' }))
    expect(await screen.findByRole('button', { name: 'Desktop' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Choose folder/ }))
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Folder to copy to' })).toHaveValue('/Users/me/Projects'))
    expect(screen.getByText('/Users/me/Projects/night-watch')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    await waitFor(() => expect(calls.find((c) => c.path === '/builds/b-1/copy')?.body).toEqual({ target: '/Users/me/Projects/night-watch' }))
  })

  it('the model picker switches the open build', async () => {
    const calls = mockFetch({
      'GET /models': { models: [{ id: 'auto', name: 'Auto' }, { id: 'opus', name: 'Opus' }], default: 'auto' },
      'POST /builds/b-1/model': { build: B({}) },
    })
    render(<ModelPicker buildId="b-1" />)
    fireEvent.click(await screen.findByRole('button', { name: 'Model' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Filter models' }), { target: { value: 'op' } })
    expect(screen.getAllByRole('option')).toHaveLength(1)
    fireEvent.click(screen.getByRole('option', { name: /Opus/ }))
    await waitFor(() => expect(calls.find((c) => c.path === '/builds/b-1/model')?.body).toEqual({ model: 'opus' }))
  })

  it('the model picker shows the owner step when Crew withholds the model list', async () => {
    mockFetch({ 'GET /models': { models: [], default: '', hint: 'Press Approve new permissions.' } })
    render(<ModelPicker />)
    expect(await screen.findByText('Press Approve new permissions.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Model' })).toBeNull()
  })

  it('the model picker says it is loading and tries again until Crew has a model list', async () => {
    setModelRetryMs(5)
    let n = 0
    const calls = mockFetch({
      'GET /models': () => (n++ < 2 ? { status: 200, json: { models: [], default: '' } } : { json: { models: [{ id: 'auto', name: 'Auto' }], default: 'auto' } }),
    })
    render(<ModelPicker />)
    expect(await screen.findByText('Loading models…')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Model' })).toBeInTheDocument()
    expect(calls.filter((c) => c.path === '/models')).toHaveLength(3)
    setModelRetryMs(8000)
  })
})
