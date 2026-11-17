import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULTS, FALLBACK_CHAT, LIMITS, PANES_KEY, ResizeHandle, STAGE_ROW, fitWidths } from './Panes'

describe('fitWidths', () => {
  it('keeps each side within its limits', () => {
    expect(fitWidths({ rail: 50, chat: 5000 }, 0)).toEqual({ rail: LIMITS.rail[0], chat: LIMITS.chat[1] })
  })

  it('leaves the middle pane its minimum, the chat giving way first', () => {
    const total = 1200
    const w = fitWidths({ rail: 300, chat: 700 }, total)
    expect(total - 2 * LIMITS.gap - w.rail - w.chat).toBeGreaterThanOrEqual(LIMITS.mainMin)
    expect(w.rail).toBe(300)
    expect(w.chat).toBe(1200 - 24 - 420 - 300)
  })

  it('then the Crypt, but never below the minimums', () => {
    const w = fitWidths({ rail: 340, chat: 760 }, 700)
    expect(w).toEqual({ rail: LIMITS.rail[0], chat: LIMITS.chat[0] })
  })

  it('by default leaves the middle pane room for all six stages on one row', () => {
    for (const total of [1360, 1400, 1700]) {
      const w = fitWidths(DEFAULTS, total)
      expect(total - 2 * LIMITS.gap - w.rail - w.chat).toBeGreaterThanOrEqual(STAGE_ROW)
    }
    expect(fitWidths(DEFAULTS, 0).chat).toBe(FALLBACK_CHAT) // before the page is measured
  })
})

describe('ResizeHandle', () => {
  beforeEach(() => {
    // jsdom has no PointerEvent, so fireEvent's pointer events would carry no clientX.
    if (!('PointerEvent' in window) || !new (window as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent('x', { clientX: 1 }).clientX) {
      class PE extends MouseEvent {
        pointerId: number
        constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
          super(type, init)
          this.pointerId = init.pointerId ?? 1
        }
      }
      Object.defineProperty(window, 'PointerEvent', { configurable: true, value: PE })
    }
    const mem = new Map<string, string>()
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) },
    })
  })

  it('arrow keys move the bar; the chat widens when its bar moves left', () => {
    const got: number[] = []
    render(<ResizeHandle side="chat" value={FALLBACK_CHAT} onChange={(v) => got.push(v)} onReset={() => undefined} />)
    const bar = screen.getByRole('separator', { name: 'Resize the chat' })
    expect(bar).toHaveAttribute('aria-valuenow', String(FALLBACK_CHAT))
    fireEvent.keyDown(bar, { key: 'ArrowLeft' })
    fireEvent.keyDown(bar, { key: 'ArrowRight' })
    expect(got).toEqual([FALLBACK_CHAT + 16, FALLBACK_CHAT - 16])
  })

  it('dragging the Crypt bar right widens the Crypt, and double-click resets', () => {
    const got: Array<[number, boolean]> = []
    let reset = false
    render(<ResizeHandle side="rail" value={200} onChange={(v, p) => got.push([v, p])} onReset={() => { reset = true }} />)
    const bar = screen.getByRole('separator', { name: 'Resize the builds list' })
    fireEvent.pointerDown(bar, { clientX: 100, pointerId: 1 })
    fireEvent.pointerMove(bar, { clientX: 140, pointerId: 1 })
    fireEvent.pointerUp(bar, { clientX: 150, pointerId: 1 })
    expect(got).toEqual([[240, false], [250, true]])
    fireEvent.doubleClick(bar)
    expect(reset).toBe(true)
    expect(PANES_KEY).toBe('conjure.panes.v2')
  })
})
