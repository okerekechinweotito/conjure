// The board: sticky notes you type in directly, drag from anywhere and resize from the corner.
import { Trash2 } from 'lucide-react'
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { ColorId, Note } from './notes'
import { COLOR_IDS, COLORS, FONT, MAX_BODY, MAX_H, MAX_POS, MAX_TITLE, MAX_W, MIN_H, MIN_W, TEXT, TEXT_SOFT, clamp } from './notes'

export type Rect = { x: number; y: number; w: number; h: number }

type Drag = { id: string; mode: 'move' | 'size'; sx: number; sy: number; start: Rect }

// A press on a note that moves less than this many pixels is a click (it places the cursor).
const DRAG_START_PX = 5
const STRIP_H = 30

// Placeholder color and focus look cannot be set inline, so the page carries this small sheet.
const SHEET = `
.sb-note input::placeholder, .sb-note textarea::placeholder { color: ${TEXT_SOFT}; opacity: 1; }
.sb-note input:focus, .sb-note textarea:focus { outline: none; }
.sb-note button:focus-visible { outline: 2px solid ${TEXT}; outline-offset: 1px; }
.sb-note.sb-dragging, .sb-note.sb-dragging * { cursor: grabbing !important; user-select: none; }
`

export function Board(props: {
  boardRef: RefObject<HTMLDivElement>
  notes: Note[]
  focusId: string | null
  onFocused: () => void
  onText: (id: string, patch: { title?: string; body?: string }) => void
  onCommit: (id: string) => void
  onLayout: (id: string, rect: Rect) => void
  onColor: (id: string, color: ColorId) => void
  onDelete: (id: string) => void
}) {
  const { boardRef, notes, focusId, onFocused, onText, onCommit, onLayout, onColor, onDelete } = props
  const drag = useRef<Drag | null>(null)
  const press = useRef<{ id: string; sx: number; sy: number; pointerId: number; start: Rect } | null>(null)
  const liveRef = useRef<Record<string, Rect>>({})
  const [live, setLive] = useState<Record<string, Rect>>({})
  const [dragging, setDragging] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [picker, setPicker] = useState<string | null>(null)
  const [order, setOrder] = useState<Record<string, number>>({})
  const topRef = useRef(1)
  const bodyRefs = useRef<Record<string, HTMLTextAreaElement | null>>({})
  const pickerRef = useRef<HTMLDivElement | null>(null)
  const layoutRef = useRef(onLayout)
  layoutRef.current = onLayout

  const bring = (id: string) => {
    if (order[id] === topRef.current) return
    topRef.current += 1
    const z = topRef.current
    setOrder((o) => ({ ...o, [id]: z }))
  }

  // A new note gets the cursor in its text area right away.
  useEffect(() => {
    if (!focusId) return
    const el = bodyRefs.current[focusId]
    if (!el) return
    el.focus()
    bring(focusId)
    onFocused()
  })

  // The color row closes on Escape or a click outside it.
  useEffect(() => {
    if (!picker) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node | null
      if (pickerRef.current && t && pickerRef.current.contains(t)) return
      if (t instanceof Element && t.closest('[data-color-dot]')) return
      setPicker(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPicker(null)
    }
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [picker])

  const rectOf = (n: Note): Rect => live[n.id] ?? { x: n.x, y: n.y, w: n.w, h: n.h }

  const apply = (clientX: number, clientY: number) => {
    const d = drag.current
    if (!d) return
    const dx = clientX - d.sx
    const dy = clientY - d.sy
    const s = d.start
    const next: Rect = d.mode === 'move'
      ? { ...s, x: clamp(s.x + dx, 0, MAX_POS), y: clamp(s.y + dy, 0, MAX_POS) }
      : { ...s, w: clamp(s.w + dx, MIN_W, MAX_W), h: clamp(s.h + dy, MIN_H, MAX_H) }
    liveRef.current = { ...liveRef.current, [d.id]: next }
    setLive(liveRef.current)
  }

  const finish = () => {
    const d = drag.current
    drag.current = null
    press.current = null
    setDragging(null)
    if (!d) return
    const r = liveRef.current[d.id]
    const rest = { ...liveRef.current }
    delete rest[d.id]
    liveRef.current = rest
    setLive(rest)
    if (r && (r.x !== d.start.x || r.y !== d.start.y || r.w !== d.start.w || r.h !== d.start.h)) layoutRef.current(d.id, r)
  }

  // Moving a note: a press anywhere on it (except its buttons and resize corner) waits.
  // If the pointer moves 5px or more before it is let go, the note follows the pointer.
  // Otherwise it was a click, and the browser puts the cursor in the title or text as usual.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const p = press.current
      if (!p || e.pointerId !== p.pointerId) return
      if (!drag.current) {
        if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < DRAG_START_PX) return
        drag.current = { id: p.id, mode: 'move', sx: p.sx, sy: p.sy, start: p.start }
        setDragging(p.id)
        // Stop any text selection the press began, so the drag does not select words.
        const active = document.activeElement as HTMLElement | null
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) active.blur()
        window.getSelection()?.removeAllRanges()
      }
      e.preventDefault()
      apply(e.clientX, e.clientY)
    }
    const onUp = (e: PointerEvent) => {
      const p = press.current
      if (!p || e.pointerId !== p.pointerId) return
      finish()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  const pressNote = (e: ReactPointerEvent<HTMLElement>, n: Note) => {
    bring(n.id)
    if (e.button !== 0) return
    const t = e.target as Element | null
    if (t && t.closest('button, [data-no-drag]')) return
    press.current = { id: n.id, sx: e.clientX, sy: e.clientY, pointerId: e.pointerId, start: rectOf(n) }
    // A press on the strip (not a text field) has no click job, so it must not select text.
    if (t && !t.closest('input, textarea')) e.preventDefault()
  }

  const beginResize = (e: ReactPointerEvent<HTMLElement>, n: Note) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    bring(n.id)
    press.current = null
    drag.current = { id: n.id, mode: 'size', sx: e.clientX, sy: e.clientY, start: rectOf(n) }
  }

  let width = 0
  let height = 0
  for (const n of notes) {
    const r = rectOf(n)
    width = Math.max(width, r.x + r.w + 160)
    height = Math.max(height, r.y + r.h + 160)
  }

  return (
    <div ref={boardRef} className="flex-1 min-h-0 overflow-auto relative" aria-label="Sticky notes board">
      <style>{SHEET}</style>
      <div className="relative" style={{ width, height, minWidth: '100%', minHeight: '100%' }}>
        {notes.map((n) => {
          const r = rectOf(n)
          const c = COLORS[n.color]
          const isFocused = focused === n.id
          const showControls = hover === n.id || isFocused || picker === n.id
          return (
            <div
              key={n.id}
              className={`sb-note absolute flex flex-col${dragging === n.id ? ' sb-dragging' : ''}`}
              style={{
                left: r.x, top: r.y, width: r.w, height: r.h, zIndex: order[n.id] ?? 0,
                background: c.bg, color: TEXT, fontFamily: FONT, cursor: 'grab',
                border: `1px solid ${c.edge}`, borderRadius: 8,
                boxShadow: dragging === n.id
                  ? '0 10px 24px rgba(0,0,0,0.28)'
                  : isFocused
                    ? `0 0 0 2px ${c.edge}, 0 6px 16px rgba(0,0,0,0.22)`
                    : '0 2px 8px rgba(0,0,0,0.18)',
              }}
              onPointerDown={(e) => pressNote(e, n)}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover((h) => (h === n.id ? null : h))}
              onFocus={() => setFocused(n.id)}
              onBlur={(e) => {
                const next = e.relatedTarget as Node | null
                if (next && e.currentTarget.contains(next)) return
                setFocused((f) => (f === n.id ? null : f))
              }}
              title="Click to type, drag to move"
            >
              <div
                className="flex items-center gap-1 px-2 select-none"
                style={{ height: STRIP_H, minHeight: STRIP_H }}
              >
                <button
                  type="button"
                  data-color-dot
                  className="rounded-full"
                  style={{
                    width: 18, height: 18, background: c.bg, border: `2px solid ${TEXT_SOFT}`,
                    visibility: showControls ? 'visible' : 'hidden', cursor: 'pointer',
                  }}
                  onClick={() => setPicker((p) => (p === n.id ? null : n.id))}
                  aria-label={`Note color: ${c.label}. Change color`}
                  aria-expanded={picker === n.id}
                  title="Change color"
                />
                <span className="flex-1" />
                <button
                  type="button"
                  className="p-1 rounded"
                  style={{ color: TEXT, visibility: showControls ? 'visible' : 'hidden', cursor: 'pointer' }}
                  onClick={() => onDelete(n.id)}
                  aria-label="Delete note"
                  title="Delete note"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {picker === n.id && (
                <div
                  ref={pickerRef}
                  role="group"
                  aria-label="Note color"
                  data-no-drag
                  className="absolute flex flex-wrap gap-1.5 p-2 rounded-md"
                  style={{
                    top: STRIP_H, left: 6, right: 6, zIndex: 2, cursor: 'default',
                    background: '#FFFFFF', border: '1px solid #D4D4D8', boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
                  }}
                >
                  {COLOR_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="rounded-full"
                      style={{
                        width: 24, height: 24, background: COLORS[id].bg, cursor: 'pointer',
                        border: id === n.color ? `2px solid ${TEXT}` : `1px solid ${COLORS[id].edge}`,
                      }}
                      onClick={() => {
                        setPicker(null)
                        if (id !== n.color) onColor(n.id, id)
                      }}
                      aria-label={COLORS[id].label}
                      aria-pressed={id === n.color}
                      title={COLORS[id].label}
                    />
                  ))}
                </div>
              )}

              <input
                className="w-full bg-transparent border-0"
                style={{ padding: '0 16px 6px', fontSize: 22, fontWeight: 600, lineHeight: 1.3, color: TEXT, fontFamily: FONT, cursor: 'text' }}
                value={n.title}
                maxLength={MAX_TITLE}
                placeholder="Title"
                aria-label="Note title"
                onChange={(e) => onText(n.id, { title: e.target.value })}
                onBlur={() => onCommit(n.id)}
              />
              <textarea
                ref={(el) => { bodyRefs.current[n.id] = el }}
                className="flex-1 min-h-0 w-full bg-transparent border-0"
                style={{
                  padding: '4px 16px 20px', fontSize: 19, lineHeight: 1.5, color: TEXT, fontFamily: FONT, cursor: 'text',
                  resize: 'none', whiteSpace: 'pre-wrap', overflowWrap: 'break-word',
                }}
                value={n.body}
                maxLength={MAX_BODY}
                placeholder="Write a note..."
                aria-label="Note text"
                onChange={(e) => onText(n.id, { body: e.target.value })}
                onBlur={() => onCommit(n.id)}
              />

              <div
                className="absolute"
                data-no-drag
                style={{
                  right: 0, bottom: 0, width: 16, height: 16, cursor: 'nwse-resize', touchAction: 'none',
                  borderRight: `3px solid ${c.edge}`, borderBottom: `3px solid ${c.edge}`, borderBottomRightRadius: 8,
                }}
                onPointerDown={(e) => beginResize(e, n)}
                onPointerMove={(e) => { if (drag.current?.mode === 'size') apply(e.clientX, e.clientY) }}
                onPointerUp={finish}
                onPointerCancel={finish}
                aria-label="Drag to resize"
                title="Drag to resize"
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
