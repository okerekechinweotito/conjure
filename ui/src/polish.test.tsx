import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BuilderPage } from './BuilderPage'
import { ModelPicker } from './ModelPicker'
import { PastBuilds } from './PastBuilds'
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
    const chip = await screen.findByText('Graveyard Shift')
    fireEvent.click(chip)
    expect(screen.getByRole('textbox')).not.toHaveValue('')
    fireEvent.click(chip)
    expect(screen.getByRole('textbox')).toHaveValue('')
    expect(screen.getByText('Conjure decides')).toBeInTheDocument()
    fireEvent.click(chip)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } })
    expect(screen.getByText('Conjure decides')).toBeInTheDocument()
    expect(chip).toHaveAttribute('aria-pressed', 'false')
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
    expect(screen.getByText('It will be copied to /Users/me/Projects/night-watch')).toBeInTheDocument()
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
})
