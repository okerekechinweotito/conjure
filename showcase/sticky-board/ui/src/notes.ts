// Note shape, colors, sizes and small helpers shared by the page.

export type ColorId = 'yellow' | 'blue' | 'green' | 'pink' | 'orange' | 'purple' | 'lavender' | 'white' | 'grey'

export type Note = {
  id: string
  title: string
  body: string
  color: ColorId
  x: number
  y: number
  w: number
  h: number
  created: number
  updated: number
}

// Every background is light, and all text is the same near-black, so each pair
// is above 4.5:1 contrast on light and dark dashboard themes alike.
export const TEXT = '#1F1F1F'
export const TEXT_SOFT = 'rgba(31,31,31,0.6)'

export const COLORS: Record<ColorId, { label: string; bg: string; edge: string }> = {
  yellow: { label: 'Yellow', bg: '#FFF3A3', edge: '#E6CF55' },
  blue: { label: 'Light blue', bg: '#CFE8FF', edge: '#8DBFEA' },
  green: { label: 'Light green', bg: '#D3F5D0', edge: '#8CCF86' },
  pink: { label: 'Pink', bg: '#FFD6E7', edge: '#EC9DBE' },
  orange: { label: 'Orange', bg: '#FFD8A8', edge: '#EDAA5E' },
  purple: { label: 'Purple', bg: '#D9C2FF', edge: '#A985E6' },
  lavender: { label: 'Lavender', bg: '#ECE4FB', edge: '#C3B3E6' },
  white: { label: 'White', bg: '#FFFFFF', edge: '#D4D4D8' },
  grey: { label: 'Light grey', bg: '#E4E4E7', edge: '#B4B4BB' },
}

export const COLOR_IDS = Object.keys(COLORS) as ColorId[]

export const NOTE_W = 360
export const NOTE_H = 320
export const MIN_W = 180
export const MIN_H = 140
export const MAX_W = 1600
export const MAX_H = 1600
export const MAX_POS = 20000
export const MAX_TITLE = 200
export const MAX_BODY = 20000

// The empty notes a board starts with when it opens with no notes: loose, scattered and
// partly overlapping. Later entries are drawn on top of earlier ones.
export const STARTER_NOTES: { color: ColorId; x: number; y: number; w: number; h: number }[] = [
  { color: 'yellow', x: 123, y: 92, w: 360, h: 320 },
  { color: 'lavender', x: 265, y: 584, w: 360, h: 320 },
  { color: 'purple', x: 3, y: 252, w: 396, h: 582 },
  { color: 'purple', x: 614, y: 29, w: 360, h: 320 },
  { color: 'blue', x: 566, y: 433, w: 360, h: 320 },
  { color: 'orange', x: 750, y: 538, w: 360, h: 320 },
  { color: 'orange', x: 1049, y: 97, w: 360, h: 320 },
  { color: 'green', x: 1104, y: 402, w: 373, h: 435 },
]

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'

export function clamp(v: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, v))
}

// A random note color that is never the same as the one given (the last new note's color).
export function randomColor(last: ColorId | null): ColorId {
  const pool = last ? COLOR_IDS.filter((id) => id !== last) : COLOR_IDS
  return pool[Math.floor(Math.random() * pool.length)]
}

type Box = { x: number; y: number; w: number; h: number }

const GAP = 16
const STEP = 24
const EDGE = 24

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP
}

// Pick a random spot inside the visible part of the board where a w x h note touches no other note.
// When the view has no room, the note goes under all the other notes, at the left edge of the view.
export function findSpot(notes: Box[], view: Box, w: number, h: number): { x: number; y: number } {
  const free: { x: number; y: number }[] = []
  const left = Math.max(0, view.x + EDGE)
  const top = Math.max(0, view.y + EDGE)
  const right = view.x + view.w - EDGE - w
  const bottom = view.y + view.h - EDGE - h
  for (let y = top; y <= bottom; y += STEP) {
    for (let x = left; x <= right; x += STEP) {
      const box = { x, y, w, h }
      if (!notes.some((n) => overlaps(box, n))) free.push({ x, y })
    }
  }
  if (free.length > 0) {
    const p = free[Math.floor(Math.random() * free.length)]
    return { x: clamp(Math.round(p.x), 0, MAX_POS), y: clamp(Math.round(p.y), 0, MAX_POS) }
  }
  const lowest = notes.reduce((m, n) => Math.max(m, n.y + n.h), 0)
  const y = notes.length > 0 ? lowest + GAP + EDGE : top
  return { x: clamp(Math.round(left), 0, MAX_POS), y: clamp(Math.round(y), 0, MAX_POS) }
}

export function newId(): string {
  const c = globalThis.crypto as Crypto | undefined
  if (c && typeof c.randomUUID === 'function') return c.randomUUID().replace(/-/g, '')
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
}

// A note from the backend is drawn only when its fields have the right types.
export function readNote(v: unknown): Note | null {
  const n = v as Partial<Note> | null
  if (!n || typeof n.id !== 'string' || !n.id) return null
  if (typeof n.color !== 'string' || !(n.color in COLORS)) return null
  const num = (x: unknown, d: number) => (typeof x === 'number' && Number.isFinite(x) ? x : d)
  return {
    id: n.id,
    title: typeof n.title === 'string' ? n.title : '',
    body: typeof n.body === 'string' ? n.body : '',
    color: n.color as ColorId,
    x: num(n.x, 0),
    y: num(n.y, 0),
    w: clamp(num(n.w, NOTE_W), MIN_W, MAX_W),
    h: clamp(num(n.h, NOTE_H), MIN_H, MAX_H),
    created: Math.round(num(n.created, Date.now())),
    updated: Math.round(num(n.updated, Date.now())),
  }
}

// Turn a failed backend call into a short reason the user can act on.
export function errorText(err: unknown): string {
  const e = err as { message?: unknown; status?: unknown; body?: unknown } | null
  const body = e?.body as { error?: unknown } | string | null | undefined
  const fromBody = typeof body === 'string' ? body : typeof body?.error === 'string' ? body.error : ''
  const message = typeof e?.message === 'string' ? e.message : ''
  const status = typeof e?.status === 'number' ? e.status : 0
  const text = (fromBody || message).trim()
  const lower = text.toLowerCase()
  if (lower.includes('timed out')) {
    return 'Sticky Board did not answer in time. Make sure the app is enabled in Apps > Library, then press Try again.'
  }
  if (status === 401 || lower.includes('unsigned')) return 'Sticky Board refused the request. Restart the app in Apps > Library.'
  if (status === 403 || lower.includes('not permitted') || lower.includes('not allowed')) {
    return 'Crew blocked the request. Update Sticky Board in Apps > Library, then reload this page.'
  }
  if (status === 502 || status === 503 || status === 504 || lower.includes('failed to fetch') || lower.includes('network')) {
    return 'The Sticky Board backend is not answering. Make sure the app is enabled in Apps > Library.'
  }
  if (text) return text.length > 140 ? `${text.slice(0, 137)}...` : text
  return 'Something went wrong. Try again.'
}
