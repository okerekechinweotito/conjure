import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EFFECTS_KEY, Effects, EffectsContext, EffectsSwitch, MOOD_MS, MOODS, StandingGhosts, THUNDER, TIMING, readLevel, type EffectsLevel } from './Effects'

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

  it('is on by default, and old Calm/Full choices read as on', () => {
    expect(readLevel()).toBe('on')
    window.localStorage.setItem(EFFECTS_KEY, 'calm')
    expect(readLevel()).toBe('on')
    window.localStorage.setItem(EFFECTS_KEY, 'off')
    expect(readLevel()).toBe('off')
  })

  it('the switch flips between on and off', () => {
    let level: EffectsLevel = 'on'
    const { rerender } = render(<EffectsSwitch level={level} onChange={(l) => { level = l }} />)
    const sw = screen.getByRole('switch')
    expect(sw).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(sw)
    expect(level).toBe('off')
    rerender(<EffectsSwitch level={level} onChange={(l) => { level = l }} />)
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  })

  it('Off draws nothing', () => {
    render(<Effects level="off" />)
    expect(screen.queryByTestId('fx')).toBeNull()
  })

  it('thunder strikes early and often, then clears', () => {
    render(<Effects level="on" />)
    expect(screen.getByTestId('fx')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByTestId('fx-flash')).toBeNull()
    act(() => { vi.advanceTimersByTime(THUNDER.first + 1) })
    expect(screen.getByTestId('fx-flash')).toBeInTheDocument()
    act(() => { vi.advanceTimersByTime(THUNDER.dur) })
    expect(screen.queryByTestId('fx-flash')).toBeNull()
    act(() => { vi.advanceTimersByTime(THUNDER.max) })
    expect(screen.getByTestId('fx-flash')).toBeInTheDocument()
  })

  it('thunder never strikes more often than every 4 seconds', () => {
    expect(THUNDER.min).toBeGreaterThanOrEqual(4_000)
    expect(THUNDER.max).toBeLessThanOrEqual(7_000)
  })

  it('every effect is first seen within 5 seconds and comes back within 10', () => {
    expect(THUNDER.first).toBeLessThan(5_000)
    for (const [first, , max] of Object.values(TIMING)) {
      expect(first).toBeLessThan(5_000)
      expect(max).toBeLessThanOrEqual(10_000)
    }
  })

  it('the moon changes mood, including a face and an eclipse', () => {
    render(<Effects level="on" />)
    const seen = new Set<string>()
    for (let i = 0; i < MOODS.length; i++) {
      seen.add(screen.getByTestId('fx-moon').getAttribute('data-mood')!)
      act(() => { vi.advanceTimersByTime(MOOD_MS) })
    }
    expect([...seen].sort()).toEqual(['blood', 'eclipse', 'face', 'pale', 'sick'])
  })

  it('reduced motion shows only the still effects', () => {
    setReducedMotion(true)
    render(<Effects level="on" />)
    act(() => { vi.advanceTimersByTime(120_000) })
    expect(screen.queryByTestId('fx-flash')).toBeNull()
    expect(screen.getByTestId('fx-moon')).toHaveAttribute('data-mood', 'pale')
    expect(document.querySelector('.cj-fx-web')).not.toBeNull()
    expect(document.querySelectorAll('.cj-fx-red-eyes')).toHaveLength(3)
  })

  it('the three ghosts stay at the bottom centre and in the header only while effects are on', () => {
    const both = (
      <>
        <StandingGhosts place="bottom" />
        <StandingGhosts place="header" />
      </>
    )
    const { rerender } = render(<EffectsContext.Provider value="on">{both}</EffectsContext.Provider>)
    expect(screen.getByTestId('ghosts-bottom').querySelectorAll('img')).toHaveLength(3)
    expect(screen.getByTestId('ghosts-header').querySelectorAll('img')).toHaveLength(3)
    rerender(<EffectsContext.Provider value="off">{both}</EffectsContext.Provider>)
    expect(screen.queryByTestId('ghosts-bottom')).toBeNull()
    expect(screen.queryByTestId('ghosts-header')).toBeNull()
  })

  it('effects.css: catches no clicks, cuts light hard, nests no keyframes, honours reduced motion', () => {
    const css = readFileSync(join(__dirname, 'effects.css'), 'utf8')
    expect(css).toMatch(/\.cj-fx \{[^}]*pointer-events: none/)
    expect(css).toMatch(/\.cj-fx-flash \{[^}]*steps\(1, end\)/)
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*{\s*\.conjure \.cj-fx \*, \.conjure \.cj-fx-flame, \.conjure \.cj-ghosts-stand \* { animation: none !important; }/)
    let depth = 0
    for (let i = 0; i < css.length; i++) {
      if (css.startsWith('@keyframes', i)) expect(depth).toBe(0)
      if (css[i] === '{') depth++
      if (css[i] === '}') depth--
    }
    expect(depth).toBe(0)
  })
})
