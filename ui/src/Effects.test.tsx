import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EFFECTS_KEY, Effects, EffectsSwitch, THUNDER, readLevel, type EffectsLevel } from './Effects'

function setReducedMotion(on: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: on && q.includes('reduce'),
    media: q,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia
}

describe('effects', () => {
  beforeEach(() => {
    const mem = new Map<string, string>()
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), clear: () => mem.clear() },
    })
    setReducedMotion(false)
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('starts at Full and remembers the chosen level', () => {
    expect(readLevel()).toBe('full')
    let level: EffectsLevel = 'full'
    render(<EffectsSwitch level={level} onChange={(l) => { level = l; window.localStorage.setItem(EFFECTS_KEY, l) }} />)
    expect(screen.getByRole('button', { name: 'Full' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Calm' }))
    expect(level).toBe('calm')
    expect(readLevel()).toBe('calm')
  })

  it('Off draws nothing', () => {
    render(<Effects level="off" />)
    expect(screen.queryByTestId('fx')).toBeNull()
  })

  it('Full strikes thunder, then clears it', () => {
    render(<Effects level="full" />)
    expect(screen.getByTestId('fx')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByTestId('fx-flash')).toBeNull()
    act(() => { vi.advanceTimersByTime(THUNDER.first + 1) })
    expect(screen.getByTestId('fx-flash')).toBeInTheDocument()
    act(() => { vi.advanceTimersByTime(THUNDER.dur) })
    expect(screen.queryByTestId('fx-flash')).toBeNull()
  })

  it('never strikes more often than every 40 seconds', () => {
    expect(THUNDER.min).toBeGreaterThanOrEqual(40_000)
  })

  it('Calm and reduced motion show only still effects', () => {
    const { unmount } = render(<Effects level="calm" />)
    act(() => { vi.advanceTimersByTime(400_000) })
    expect(screen.queryByTestId('fx-flash')).toBeNull()
    expect(document.querySelector('.cj-fx-bat, .cj-fx-peek, .cj-fx-spider')).toBeNull()
    unmount()
    setReducedMotion(true)
    render(<Effects level="full" />)
    act(() => { vi.advanceTimersByTime(400_000) })
    expect(screen.queryByTestId('fx-flash')).toBeNull()
    expect(document.querySelector('.cj-fx-web')).not.toBeNull()
  })

  it('effects.css: catches no clicks, cuts light hard, nests no keyframes, honours reduced motion', () => {
    const css = readFileSync(join(__dirname, 'effects.css'), 'utf8')
    expect(css).toMatch(/\.cj-fx \{[^}]*pointer-events: none/)
    expect(css).toMatch(/\.cj-fx-flash \{[^}]*steps\(1, end\)/)
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*{\s*\.conjure \.cj-fx \*, \.conjure \.cj-fx-flame { animation: none !important; }/)
    let depth = 0
    for (let i = 0; i < css.length; i++) {
      if (css.startsWith('@keyframes', i)) expect(depth).toBe(0)
      if (css[i] === '{') depth++
      if (css[i] === '}') depth--
    }
    expect(depth).toBe(0)
  })
})
