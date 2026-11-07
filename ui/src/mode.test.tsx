import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { BuilderPage } from './BuilderPage'
import { BASE_ROUTES, mockFetch } from './test/fetch'
import { sdkState } from './test/sdk'
import { cssVars, resolveMode } from './tokens'

// Regression: the host's useTheme().mode is the page's data-theme ("ocean-dark", "custom-x-light", ...),
// and the page crashed with "Cannot convert undefined or null to object" for any value but dark or light.
describe('theme mode from the host', () => {
  afterEach(() => {
    sdkState.mode = 'dark'
  })

  it.each([
    ['dark', 'dark'], ['light', 'light'], ['ocean-dark', 'dark'], ['custom-mine-light', 'light'],
    ['emerald', 'dark'], ['', 'dark'], [undefined, 'dark'], [null, 'dark'],
  ])('maps %s to %s', (raw, want) => {
    expect(resolveMode(raw)).toBe(want)
    expect(cssVars(raw)['--cj-bg']).toBeTruthy()
  })

  it('renders with a colour-theme mode instead of crashing', async () => {
    sdkState.mode = 'ocean-light'
    mockFetch(BASE_ROUTES)
    const { container } = render(<BuilderPage />)
    expect(await screen.findByText('Graveyard Shift')).toBeInTheDocument()
    expect(container.querySelector('.conjure')).toHaveAttribute('data-mode', 'light')
  })

  it('renders when an API list comes back without its field', async () => {
    mockFetch({ ...BASE_ROUTES, 'GET /spells': {}, 'GET /builds': {} })
    render(<BuilderPage />)
    expect(await screen.findByText('No starter ideas found.')).toBeInTheDocument()
  })
})
