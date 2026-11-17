import { useCallback, useEffect, useRef, useState } from 'react'

// Drag-to-resize for the builder's three panes (requirement 1.3): the Crypt on the left and the
// chat on the right have a width you can drag between limits; the middle pane takes the rest and
// never gets narrower than MAIN_MIN. Widths are remembered in the browser.
export const LIMITS = { rail: [160, 340] as const, chat: [360, 760] as const, mainMin: 420, gap: 12 }
// chat 0 means "auto": the chat takes what is left once the middle pane has STAGE_ROW, so the six
// stages fit on one row by default. DEFAULTS.chat is used only before the page is measured.
export const DEFAULTS = { rail: 176, chat: 0 }
export const FALLBACK_CHAT = 420
// The stage row (about 740 px) plus the middle pane's padding.
export const STAGE_ROW = 790
// v2: the old key held 211/540 from before the auto default; a fresh key lets everyone get it.
export const PANES_KEY = 'conjure.panes.v2'
const STEP = 16

export interface Widths {
  rail: number
  chat: number
}

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, Math.round(v)))

// Fit the wanted widths into the page: each within its limits, and leave the middle pane its
// minimum. When there is not enough room, the chat gives way first, then the Crypt.
export function fitWidths(want: Widths, total: number): Widths {
  let rail = clamp(want.rail, LIMITS.rail)
  const auto = !(want.chat > 0)
  let chat = clamp(auto ? (total > 0 ? total - 2 * LIMITS.gap - rail - STAGE_ROW : FALLBACK_CHAT) : want.chat, LIMITS.chat)
  if (total > 0) {
    const room = total - 2 * LIMITS.gap - LIMITS.mainMin
    if (rail + chat > room) chat = Math.max(LIMITS.chat[0], room - rail)
    if (rail + chat > room) rail = Math.max(LIMITS.rail[0], room - chat)
  }
  return { rail, chat }
}

function readWidths(): Widths {
  try {
    const v = JSON.parse(window.localStorage.getItem(PANES_KEY) || 'null') as Partial<Widths> | null
    return { rail: Number(v?.rail) || DEFAULTS.rail, chat: Number(v?.chat) || DEFAULTS.chat }
  } catch {
    return { ...DEFAULTS }
  }
}

function saveWidths(w: Widths) {
  try {
    window.localStorage.setItem(PANES_KEY, JSON.stringify(w))
  } catch {
    // storage may be off; the widths last for this visit
  }
}

// The wanted widths, the shell's measured width, and the widths that fit.
export function usePaneWidths() {
  const shell = useRef<HTMLDivElement | null>(null)
  const [want, setWant] = useState<Widths>(() => readWidths())
  const [total, setTotal] = useState(0)
  useEffect(() => {
    const el = shell.current
    if (!el) return
    const measure = () => setTotal(el.clientWidth)
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  const fit = fitWidths(want, total)
  const set = useCallback((next: Widths, persist = true) => {
    setWant(next)
    if (persist) saveWidths(next)
  }, [])
  return { shell, fit, want, total, set }
}

interface HandleProps {
  side: 'rail' | 'chat'
  value: number
  onChange: (v: number, persist: boolean) => void
  onReset: () => void
}

// A thin bar in the gap between two panes. Drag it, use the arrow keys, or double-click to reset.
export function ResizeHandle({ side, value, onChange, onReset }: HandleProps) {
  const [drag, setDrag] = useState(false)
  const start = useRef({ x: 0, v: 0 })
  const [lo, hi] = LIMITS[side]
  // Dragging right widens the Crypt and narrows the chat.
  const dir = side === 'rail' ? 1 : -1
  const label = side === 'rail' ? 'Resize the builds list' : 'Resize the chat'

  function down(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault()
    start.current = { x: e.clientX, v: value }
    setDrag(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    document.body.style.userSelect = 'none'
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag) return
    onChange(start.current.v + dir * (e.clientX - start.current.x), false)
  }
  function up(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag) return
    setDrag(false)
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    document.body.style.userSelect = ''
    onChange(start.current.v + dir * (e.clientX - start.current.x), true)
  }
  function key(e: React.KeyboardEvent<HTMLDivElement>) {
    const d = e.key === 'ArrowRight' ? STEP : e.key === 'ArrowLeft' ? -STEP : 0
    if (d) {
      e.preventDefault()
      onChange(value + dir * d, true)
    } else if (e.key === 'Home') {
      e.preventDefault()
      onChange(lo, true)
    } else if (e.key === 'End') {
      e.preventDefault()
      onChange(hi, true)
    }
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuenow={value}
      tabIndex={0}
      title={`${label} (double-click to reset)`}
      className="cj-resize"
      data-side={side}
      data-dragging={drag}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onDoubleClick={onReset}
      onKeyDown={key}
    />
  )
}
