import { useNotify } from '@kirocrew/app-sdk'
import { Check, Loader2, Plus, RotateCcw, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Rect } from './Board'
import { Board } from './Board'
import { Boundary } from './Boundary'
import type { ColorId, Note } from './notes'
import { NOTE_H, NOTE_W, STARTER_NOTES, errorText, findSpot, newId, randomColor, readNote } from './notes'
import { BusyBtn } from './ui'

// The Add Note button: a large green button with white text.
const ADD_GREEN = '#3A834A'
const ADD_SHEET = `
.sb-add:focus-visible { outline: 2px solid ${ADD_GREEN}; outline-offset: 2px; }
`

const NOTES_PATH = '/apps/sticky-board/api/notes'
const LOAD_TRIES = 4
const LOAD_RETRY_MS = 1000
const LOAD_TIMEOUT_MS = 10_000
const SAVE_DELAY_MS = 600
const UNDO_MS = 6000

// Calls to the app's own backend. The gateway forwards /apps/sticky-board/api/<path> to the backend
// as /api/<path> and signs each request, so the page needs no token and no permissions.api entry.
class ApiError extends Error {
  status: number
  body: unknown
  constructor(status: number, body: unknown) {
    const b = body as { error?: unknown } | null
    super(typeof b?.error === 'string' ? b.error : typeof body === 'string' && body ? body : `HTTP ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

async function call<T>(method: string, path: string, body?: unknown, keepalive = false): Promise<T> {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    keepalive,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text().catch(() => '')
  let data: unknown = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }
  if (!res.ok) throw new ApiError(res.status, data)
  return data as T
}

const notePath = (id: string) => `${NOTES_PATH}/${encodeURIComponent(id)}`
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

// A call that does not answer in time fails with a clear reason instead of hanging.
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Sticky Board timed out waiting for its backend')), ms)
    p.then(
      (v) => { window.clearTimeout(timer); resolve(v) },
      (e) => { window.clearTimeout(timer); reject(e) },
    )
  })
}

// The green Add Note button. It sits in the header when the board has notes,
// and in the center of the board when the board is empty.
function AddNoteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="sb-add flex items-center gap-2 rounded-md"
      style={{
        background: ADD_GREEN, color: '#FFFFFF', border: 0, cursor: 'pointer',
        padding: '10px 22px', fontSize: 16, fontWeight: 600, lineHeight: 1.2,
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
      }}
      onClick={onClick}
      title="Add a note (Ctrl+N)"
    >
      <Plus size={20} aria-hidden /> Add Note
    </button>
  )
}

type Phase = 'loading' | 'error' | 'open'
type Undo = { note: Note; timer: number }

export default function StickyBoard() {
  return (
    <Boundary>
      <StickyBoardPage />
    </Boundary>
  )
}

function StickyBoardPage() {
  const notify = useNotify()
  const notifyRef = useRef(notify)
  notifyRef.current = notify

  const [phase, setPhase] = useState<Phase>('loading')
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(false)
  const [notes, setNotesState] = useState<Note[]>([])
  const notesRef = useRef<Note[]>([])
  const [focusId, setFocusId] = useState<string | null>(null)
  const [pending, setPending] = useState(0)
  const [failed, setFailed] = useState<Record<string, boolean>>({})
  const [undo, setUndo] = useState<Undo | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const lastColor = useRef<ColorId | null>(null)
  // Starter notes are made at most once per page visit, even if two loads overlap.
  const seeded = useRef(false)

  // Saves for one note run one after another, so an older save never lands after a newer one.
  const chains = useRef<Record<string, Promise<unknown>>>({})
  const queued = useRef<Record<string, boolean>>({})
  const timers = useRef<Record<string, number>>({})

  const setNotes = (next: Note[]) => {
    notesRef.current = next
    setNotesState(next)
  }

  const enqueue = (id: string, task: () => Promise<unknown>) => {
    const prev = chains.current[id] ?? Promise.resolve()
    const next = prev.catch(() => undefined).then(task)
    chains.current[id] = next
    return next
  }

  const flush = useCallback((id: string, keepalive = false) => {
    window.clearTimeout(timers.current[id])
    delete timers.current[id]
    if (queued.current[id]) return
    queued.current[id] = true
    setPending((p) => p + 1)
    enqueue(id, async () => {
      queued.current[id] = false
      const n = notesRef.current.find((x) => x.id === id)
      if (!n) return
      await call('PUT', notePath(id), n, keepalive)
    })
      .then(() => setFailed((f) => {
        if (!f[id]) return f
        const rest = { ...f }
        delete rest[id]
        return rest
      }))
      .catch((err) => {
        queued.current[id] = false
        setFailed((f) => ({ ...f, [id]: true }))
        notifyRef.current(errorText(err), { kind: 'error' })
      })
      .finally(() => setPending((p) => p - 1))
  }, [])

  const schedule = (id: string) => {
    window.clearTimeout(timers.current[id])
    timers.current[id] = window.setTimeout(() => flush(id), SAVE_DELAY_MS)
  }

  const update = (id: string, change: (n: Note) => Note, now: boolean) => {
    setNotes(notesRef.current.map((n) => (n.id === id ? change(n) : n)))
    if (now) flush(id)
    else schedule(id)
  }

  const load = useCallback(async () => {
    setPhase('loading')
    setLoadError('')
    setLoading(true)
    try {
      // The backend may still be starting, so the first load tries a few times.
      let last: unknown = null
      for (let i = 0; i < LOAD_TRIES; i++) {
        if (i > 0) await wait(LOAD_RETRY_MS)
        try {
          const res = await withTimeout(call<{ notes?: unknown }>('GET', NOTES_PATH), LOAD_TIMEOUT_MS)
          const list = Array.isArray(res?.notes) ? res.notes : []
          if (list.length === 0 && !seeded.current) {
            // An empty board opens with empty starter notes, saved at once like any new note.
            seeded.current = true
            const now = Date.now()
            const starters: Note[] = STARTER_NOTES.map((s, k) => ({
              id: newId(),
              title: '',
              body: '',
              color: s.color,
              x: s.x,
              y: s.y,
              w: s.w,
              h: s.h,
              created: now + k,
              updated: now + k,
            }))
            setNotes(starters)
            lastColor.current = starters[starters.length - 1].color
            setPhase('open')
            for (const n of starters) flush(n.id)
            return
          }
          setNotes(list.map(readNote).filter((n): n is Note => n !== null))
          setPhase('open')
          return
        } catch (err) {
          last = err
        }
      }
      setLoadError(errorText(last))
      setPhase('error')
    } finally {
      setLoading(false)
    }
  }, [flush])

  useEffect(() => {
    load()
  }, [load])

  // Leaving the page sends any edit that is still waiting for its save delay.
  useEffect(() => {
    const flushAll = () => {
      for (const id of Object.keys(timers.current)) flush(id, true)
    }
    window.addEventListener('pagehide', flushAll)
    return () => {
      window.removeEventListener('pagehide', flushAll)
      flushAll()
    }
  }, [flush])

  // A new note gets a random color (never the last new note's color)
  // and a random empty spot in the visible part of the board.
  const addNote = useCallback(() => {
    const el = boardRef.current
    const view = {
      x: el?.scrollLeft ?? 0,
      y: el?.scrollTop ?? 0,
      w: el?.clientWidth ?? NOTE_W + 48,
      h: el?.clientHeight ?? NOTE_H + 48,
    }
    const spot = findSpot(notesRef.current, view, NOTE_W, NOTE_H)
    const color = randomColor(lastColor.current)
    lastColor.current = color
    const now = Date.now()
    const note: Note = {
      id: newId(),
      title: '',
      body: '',
      color,
      x: spot.x,
      y: spot.y,
      w: NOTE_W,
      h: NOTE_H,
      created: now,
      updated: now,
    }
    setNotes([...notesRef.current, note])
    setFocusId(note.id)
    flush(note.id)
  }, [flush])

  // Ctrl+N (Cmd+N on macOS) adds a note when the dashboard passes the keys to the page.
  useEffect(() => {
    if (phase !== 'open') return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        addNote()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, addNote])

  const onText = (id: string, patch: { title?: string; body?: string }) => {
    update(id, (n) => ({ ...n, ...patch, updated: Date.now() }), false)
  }

  const onCommit = (id: string) => {
    if (timers.current[id] !== undefined) flush(id)
  }

  const onLayout = (id: string, r: Rect) => {
    update(id, (n) => ({ ...n, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h), updated: Date.now() }), true)
  }

  const onColor = (id: string, color: ColorId) => {
    update(id, (n) => ({ ...n, color, updated: Date.now() }), true)
  }

  const clearUndo = () => {
    setUndo((u) => {
      if (u) window.clearTimeout(u.timer)
      return null
    })
  }

  const onDelete = (id: string) => {
    const note = notesRef.current.find((n) => n.id === id)
    if (!note) return
    window.clearTimeout(timers.current[id])
    delete timers.current[id]
    setNotes(notesRef.current.filter((n) => n.id !== id))
    setFailed((f) => {
      if (!f[id]) return f
      const rest = { ...f }
      delete rest[id]
      return rest
    })
    clearUndo()
    const timer = window.setTimeout(() => setUndo((u) => (u && u.note.id === id ? null : u)), UNDO_MS)
    setUndo({ note, timer })
    setPending((p) => p + 1)
    enqueue(id, () => call('DELETE', notePath(id)))
      .catch((err) => {
        // The delete did not reach the disk, so the note comes back.
        if (!notesRef.current.some((n) => n.id === id)) setNotes([...notesRef.current, note])
        notifyRef.current(`${errorText(err)} The note was not deleted.`, { kind: 'error' })
      })
      .finally(() => setPending((p) => p - 1))
  }

  const onUndo = () => {
    if (!undo) return
    const note = undo.note
    clearUndo()
    if (!notesRef.current.some((n) => n.id === note.id)) setNotes([...notesRef.current, note])
    flush(note.id)
  }

  const retryFailed = () => {
    for (const id of Object.keys(failed)) flush(id)
  }

  const failedCount = Object.keys(failed).length

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex flex-wrap items-center gap-3 px-6 pt-5 pb-3">
        <h1 className="text-xl font-semibold" style={{ margin: 0 }}>Sticky Board</h1>
        {phase === 'open' && (
          <span className="text-xs text-muted flex items-center gap-1" aria-live="polite">
            {pending > 0 ? (
              <><Loader2 size={12} className="animate-spin" aria-hidden /> Saving...</>
            ) : failedCount > 0 ? (
              <>Not saved</>
            ) : notes.length > 0 ? (
              <><Check size={12} aria-hidden /> Saved</>
            ) : null}
          </span>
        )}
        {phase === 'open' && failedCount > 0 && (
          <BusyBtn busy={pending > 0} onClick={retryFailed} icon={<RotateCcw size={14} />}>Retry save</BusyBtn>
        )}
        <span className="flex-1" />
        {phase === 'open' && <style>{ADD_SHEET}</style>}
        {phase === 'open' && notes.length > 0 && <AddNoteButton onClick={addNote} />}
      </div>

      {phase === 'loading' && (
        <div className="flex-1 flex items-center justify-center gap-2 text-sm text-muted" aria-busy="true">
          <Loader2 size={14} className="animate-spin" aria-hidden /> Opening Sticky Board...
        </div>
      )}

      {phase === 'error' && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="text-sm" role="alert" style={{ maxWidth: 560 }}>{loadError}</div>
          <BusyBtn busy={loading} onClick={load} icon={<RotateCcw size={14} />}>Try again</BusyBtn>
        </div>
      )}

      {phase === 'open' && (
        <div
          className="flex-1 min-h-0 flex relative mx-6 mb-4 rounded-md"
          style={{ border: '1px solid rgba(128,128,128,0.25)' }}
        >
          <Board
            boardRef={boardRef}
            notes={notes}
            focusId={focusId}
            onFocused={() => setFocusId(null)}
            onText={onText}
            onCommit={onCommit}
            onLayout={onLayout}
            onColor={onColor}
            onDelete={onDelete}
          />
          {notes.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center" style={{ pointerEvents: 'none' }}>
              <div style={{ pointerEvents: 'auto' }}>
                <AddNoteButton onClick={addNote} />
              </div>
              <div className="text-sm text-muted">Add Notes to drag and place them around the Sticky Board</div>
            </div>
          )}
          {undo && (
            <div
              className="absolute flex items-center gap-3 rounded-md px-4 py-2 text-sm"
              role="status"
              style={{
                left: '50%', bottom: 16, marginLeft: -130, width: 260, zIndex: 100000,
                background: '#2A2A2E', color: '#FFFFFF', boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
              }}
            >
              <span className="flex-1">Note deleted</span>
              <button
                type="button"
                onClick={onUndo}
                className="flex items-center gap-1 font-semibold"
                style={{ color: '#FFFFFF', background: 'transparent', border: 0, cursor: 'pointer' }}
              >
                <Undo2 size={14} aria-hidden /> Undo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
