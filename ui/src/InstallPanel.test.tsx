import { describe, expect, it, vi } from 'vitest'
import { openFresh, permissionText } from './InstallPanel'

describe('openFresh', () => {
  it('goes to the Library, then reloads so a new app is listed', () => {
    vi.useFakeTimers()
    const reload = vi.fn()
    const old = window.location
    Object.defineProperty(window, 'location', { configurable: true, value: { ...old, reload } })
    const navigate = vi.fn()
    try {
      openFresh(navigate, '/apps/library')
      expect(navigate).toHaveBeenCalledWith('/apps/library')
      expect(reload).not.toHaveBeenCalled()
      vi.advanceTimersByTime(50)
      expect(reload).toHaveBeenCalledOnce()
    } finally {
      Object.defineProperty(window, 'location', { configurable: true, value: old })
      vi.useRealTimers()
    }
  })
})

describe('permissionText', () => {
  it('shows permissions in plain words', () => {
    expect(permissionText(['/api/chat', '/api/models'])).toBe('/api/chat, /api/models')
    expect(permissionText([])).toBe('None')
    expect(permissionText(true)).toBe('Yes')
    expect(permissionText(false)).toBe('No')
    expect(permissionText({})).toBe('None')
  })
})


describe('InstallPanel', () => {
  it('shows a spinner on Yes, install it while Crew installs', async () => {
    const { render, screen, fireEvent, waitFor, within } = await import('@testing-library/react')
    const { vi } = await import('vitest')
    const { InstallPanel } = await import('./InstallPanel')
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => undefined)))
    const build = { id: 'b-1', appName: 'night-watch', status: 'passed', stage: 'report', sourcePath: '/x/night-watch' } as never
    render(<InstallPanel build={build} permissions={{}} onChanged={() => undefined} />)
    const yes = screen.getByRole('button', { name: 'Yes, install it' })
    fireEvent.click(yes)
    await waitFor(() => expect(within(yes).getByTestId('spinner')).toBeInTheDocument())
    expect(yes).toBeDisabled()
    expect(yes).toHaveAttribute('aria-busy', 'true')
    expect(within(screen.getByRole('button', { name: 'Not now' })).queryByTestId('spinner')).toBeNull()
  })
})


describe('saved hand-off', () => {
  it('comes back after leaving the page, with the terminal policy note', async () => {
    const { render, screen } = await import('@testing-library/react')
    const { InstallPanel } = await import('./InstallPanel')
    const build = {
      id: 'b-1', appName: 'night-watch', status: 'passed', stage: 'report', sourcePath: '/x/night-watch',
      handOff: {
        mode: 'manual', verb: 'install', enableOnly: true, sourcePath: '/x/night-watch', appStoreRoute: '/apps/library',
        steps: ['Open Apps → Library and find night-watch.'], commands: ['kirocrew app enable night-watch'],
        policyNote: 'Set `agent.apps_allow_third_party` to lift it.',
      },
    } as never
    render(<InstallPanel build={build} permissions={{}} onChanged={() => undefined} />)
    expect(screen.queryByRole('button', { name: 'Yes, install it' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Open Apps → Library' })).toBeInTheDocument()
    expect(screen.getByText('agent.apps_allow_third_party').tagName).toBe('CODE')
  })

  it('a changed app asks for Sync in the Library, not a reinstall', async () => {
    const { render, screen } = await import('@testing-library/react')
    const { InstallPanel } = await import('./InstallPanel')
    const build = {
      id: 'b-2', appName: 'night-watch', status: 'passed', stage: 'report', kind: 'change', sourcePath: '/x/night-watch',
      handOff: {
        mode: 'manual', verb: 'install', sync: true, sourcePath: '/x/night-watch', appStoreRoute: '/apps/library',
        steps: ['Open Apps → Library and find night-watch.', 'Press Sync on it.'],
        commands: ['kirocrew app update night-watch --source /x/night-watch'],
      },
    } as never
    render(<InstallPanel build={build} permissions={{}} onChanged={() => undefined} />)
    expect(screen.getByText(/Sync it in the Library/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open Apps → Library' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copy path and open the App Store' })).toBeNull()
    expect(screen.queryByText('Path')).toBeNull()
  })
})
