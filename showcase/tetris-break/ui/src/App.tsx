import { Btn, Card, CardTitle, PageHeader } from '@kirocrew/app-sdk/ui'
import { Loader2, Music, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { sound } from './sound'

const SCORES_PATH = '/apps/tetris-break/api/scores'
const GAME_PATH = '/apps/tetris-break/api/game'

// The page talks only to this app's own backend, so it uses a plain same-origin fetch.
// The gateway signs the request on its way to the backend; no permissions.api entry is needed.
type ApiError = { message: string; status: number; body: unknown }

async function request(method: string, path: string, body?: unknown): Promise<unknown> {
  let res: Response
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (err) {
    const error: ApiError = { message: err instanceof Error ? err.message : 'Failed to fetch', status: 0, body: null }
    throw error
  }
  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }
  if (!res.ok) {
    const error: ApiError = { message: `HTTP ${res.status}`, status: res.status, body: data }
    throw error
  }
  return data
}

const appApi = {
  get: (path: string) => request('GET', path),
  post: (path: string, body: unknown) => request('POST', path, body),
  put: (path: string, body: unknown) => request('PUT', path, body),
  del: (path: string) => request('DELETE', path),
}
const AUTOSAVE_MS = 1500
const LOCAL_SAVE_MS = 400
const LOAD_TRIES = 4
const LOAD_RETRY_MS = 1000
const COLS = 10
const ROWS = 20
const MAX_SCORES = 10
const MIN_CELL = 14
const MAX_CELL = 72

// The side panel grows with the board: wider and with larger text on bigger windows.
function panelWidth(cell: number): number {
  return Math.max(230, Math.min(420, Math.round(cell * 8)))
}

function textSize(cell: number): number {
  return Math.max(13, Math.min(22, Math.round(cell * 0.5)))
}

// Each keyboard control on its own row, in words a first-time player can follow.
const CONTROLS: { keys: string[]; does: string }[] = [
  { keys: ['←', '→'], does: 'Move the piece left or right' },
  { keys: ['↓'], does: 'Drop faster (1 point a row)' },
  { keys: ['↑', 'X'], does: 'Turn the piece right' },
  { keys: ['Z'], does: 'Turn the piece left' },
  { keys: ['Space'], does: 'Drop to the bottom (2 points a row)' },
  { keys: ['P', 'Esc'], does: 'Pause or resume' },
  { keys: ['M'], does: 'Sound on or off' },
  { keys: ['Enter'], does: 'Start or play again' },
]

function KeyCap({ label }: { label: string }) {
  return (
    <kbd
      style={{
        display: 'inline-block',
        minWidth: '1.7em',
        padding: '0 0.35em',
        textAlign: 'center',
        fontFamily: 'inherit',
        fontSize: '0.9em',
        lineHeight: 1.5,
        borderRadius: 4,
        border: '1px solid rgba(128,128,128,0.45)',
        borderBottomWidth: 2,
      }}
    >
      {label}
    </kbd>
  )
}

type Matrix = number[][]
type Status = 'idle' | 'playing' | 'paused' | 'over'
type SaveState = 'idle' | 'saving' | 'saved' | 'error'
type Score = { name: string; score: number; lines: number; level: number }

const PIECES: Record<string, Matrix> = {
  I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
  S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
  Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
  J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
  L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
}
const TYPES = Object.keys(PIECES)
const COLORS: Record<string, string> = {
  I: '#38bdf8', O: '#facc15', T: '#a855f7', S: '#4ade80', Z: '#f87171', J: '#60a5fa', L: '#fb923c',
}
const LINE_POINTS = [0, 100, 300, 500, 800]

type Piece = { type: string; m: Matrix; x: number; y: number }
type Game = {
  board: (string | null)[][]
  piece: Piece | null
  next: string
  bag: string[]
  score: number
  lines: number
  level: number
  status: Status
  acc: number
}

function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function draw(g: Game): string {
  if (g.bag.length === 0) g.bag = shuffle(TYPES)
  return g.bag.pop() as string
}

function emptyBoard(): (string | null)[][] {
  return Array.from({ length: ROWS }, () => Array<string | null>(COLS).fill(null))
}

function newGame(status: Status = 'idle'): Game {
  const g: Game = {
    board: emptyBoard(), piece: null, next: 'T', bag: [], score: 0, lines: 0, level: 1, status, acc: 0,
  }
  g.next = draw(g)
  return g
}

function rotateMatrix(m: Matrix, dir: 1 | -1): Matrix {
  const n = m.length
  return m.map((_, y) => m.map((__, x) => (dir === 1 ? m[n - 1 - x][y] : m[x][n - 1 - y])))
}

function collides(board: (string | null)[][], m: Matrix, px: number, py: number): boolean {
  for (let r = 0; r < m.length; r++) {
    for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue
      const x = px + c
      const y = py + r
      if (x < 0 || x >= COLS || y >= ROWS) return true
      if (y >= 0 && board[y][x]) return true
    }
  }
  return false
}

function interval(level: number): number {
  return Math.max(70, 800 - (level - 1) * 75)
}

function spawn(g: Game) {
  const type = g.next
  g.next = draw(g)
  const m = PIECES[type].map((row) => [...row])
  const piece: Piece = { type, m, x: Math.floor((COLS - m.length) / 2), y: type === 'I' ? -1 : 0 }
  g.piece = piece
  if (collides(g.board, piece.m, piece.x, piece.y)) g.status = 'over'
}

// quiet skips the landing sound, for a hard drop that plays its own.
function lock(g: Game, quiet = false) {
  const p = g.piece
  if (!p) return
  if (!quiet) sound.land()
  const levelBefore = g.level
  for (let r = 0; r < p.m.length; r++) {
    for (let c = 0; c < p.m[r].length; c++) {
      if (!p.m[r][c]) continue
      const y = p.y + r
      const x = p.x + c
      if (y < 0) {
        g.status = 'over'
        g.piece = null
        return
      }
      g.board[y][x] = p.type
    }
  }
  const kept = g.board.filter((row) => row.some((cell) => !cell))
  const cleared = ROWS - kept.length
  if (cleared > 0) {
    const fresh = Array.from({ length: cleared }, () => Array<string | null>(COLS).fill(null))
    g.board = [...fresh, ...kept]
    g.score += LINE_POINTS[cleared] * g.level
    g.lines += cleared
    g.level = 1 + Math.floor(g.lines / 10)
    sound.clear(cleared)
    if (g.level > levelBefore) sound.levelUp()
  }
  spawn(g)
}

function step(g: Game, softScore = false): boolean {
  const p = g.piece
  if (!p) return false
  if (!collides(g.board, p.m, p.x, p.y + 1)) {
    p.y += 1
    if (softScore) {
      g.score += 1
      sound.soft()
    }
    return true
  }
  lock(g)
  return false
}

function shift(g: Game, dx: number) {
  const p = g.piece
  if (p && !collides(g.board, p.m, p.x + dx, p.y)) {
    p.x += dx
    sound.move()
  }
}

function turn(g: Game, dir: 1 | -1) {
  const p = g.piece
  if (!p) return
  const rm = rotateMatrix(p.m, dir)
  for (const kick of [0, -1, 1, -2, 2]) {
    if (!collides(g.board, rm, p.x + kick, p.y)) {
      p.m = rm
      p.x += kick
      sound.turn()
      return
    }
  }
}

function hardDrop(g: Game) {
  const p = g.piece
  if (!p) return
  while (!collides(g.board, p.m, p.x, p.y + 1)) {
    p.y += 1
    g.score += 2
  }
  sound.hardDrop()
  lock(g, true)
}

function ghostY(g: Game): number {
  const p = g.piece
  if (!p) return 0
  let y = p.y
  while (!collides(g.board, p.m, p.x, y + 1)) y += 1
  return y
}

function paintCell(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha = 1) {
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2)
  ctx.globalAlpha = 1
}

type SavedGame = Pick<Game, 'board' | 'piece' | 'next' | 'bag' | 'score' | 'lines' | 'level'>

function toSaved(g: Game): SavedGame {
  return { board: g.board, piece: g.piece, next: g.next, bag: g.bag, score: g.score, lines: g.lines, level: g.level }
}

function isSaved(v: unknown): v is SavedGame {
  const s = v as SavedGame | null
  return !!s && Array.isArray(s.board) && s.board.length === ROWS && !!s.piece
    && typeof s.next === 'string' && PIECES[s.next] !== undefined && Array.isArray(s.bag)
}

function unwrapGame(res: unknown): SavedGame | null {
  const r = res as { game?: unknown; data?: { game?: unknown } } | null
  const g = r?.game ?? r?.data?.game
  return isSaved(g) ? g : null
}

// The running game is also kept in this module (alive while the dashboard stays open)
// and in localStorage (written at once, survives an abrupt exit). Both are cleared when
// the game ends or restarts.
const LOCAL_KEY = 'tetris-break:game'
let liveJson: string | null = null

function writeLocal(g: Game) {
  if (!g.piece || (g.status !== 'playing' && g.status !== 'paused')) return
  const json = JSON.stringify(toSaved(g))
  liveJson = json
  try {
    window.localStorage.setItem(LOCAL_KEY, json)
  } catch {
    // Storage may be full or blocked; the module copy and the backend still hold the game.
  }
}

function clearLocal() {
  liveJson = null
  try {
    window.localStorage.removeItem(LOCAL_KEY)
  } catch {
    // Nothing to clear.
  }
}

function readLocal(): SavedGame | null {
  let raw = liveJson
  if (!raw) {
    try {
      raw = window.localStorage.getItem(LOCAL_KEY)
    } catch {
      raw = null
    }
  }
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return isSaved(parsed) ? parsed : null
  } catch {
    return null
  }
}

function unwrapScores(res: unknown): Score[] {
  const r = res as { scores?: Score[]; data?: { scores?: Score[] } } | null
  const list = r?.scores ?? r?.data?.scores
  return Array.isArray(list) ? list : []
}

const SAVE_TRIES = 2
const SAVE_RETRY_MS = 700

// Turn a failed save into a short reason the player can read.
function saveErrorText(err: unknown): string {
  const e = err as { message?: unknown; status?: unknown; body?: unknown; error?: unknown } | null
  const body = e?.body as { error?: unknown } | string | null | undefined
  const fromBody = typeof body === 'string' ? body : typeof body?.error === 'string' ? body.error : ''
  const message = typeof e?.message === 'string' ? e.message : typeof e?.error === 'string' ? e.error : ''
  const status = typeof e?.status === 'number' ? e.status : 0
  const text = (fromBody || message).trim()
  const lower = text.toLowerCase()
  if (status === 401 || lower.includes('unsigned')) return 'the game server refused the request. Restart the app in Apps > Library'
  if (status === 403 || lower.includes('scope') || lower.includes('permission') || lower.includes('not allowed')) {
    return 'Crew blocked the request. Update or reinstall the app so its permissions apply'
  }
  if (status === 502 || status === 503 || status === 504 || lower.includes('failed to fetch') || lower.includes('network')) {
    return 'the game server is not answering. Make sure the app is enabled'
  }
  if (text) return text.length > 120 ? `${text.slice(0, 117)}...` : text
  return 'an unknown error happened'
}

export default function TetrisBreak() {
  const api = appApi
  const game = useRef<Game>(newGame())
  const boardCanvas = useRef<HTMLCanvasElement>(null)
  const nextCanvas = useRef<HTMLCanvasElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const cellRef = useRef(24)
  const apiRef = useRef(api)
  apiRef.current = api
  const ready = useRef(false)
  const saving = useRef(false)
  const again = useRef(false)
  const hasSaved = useRef(false)
  const lastPiece = useRef<Piece | null>(null)

  const [cell, setCell] = useState(24)
  const nextCell = Math.max(16, Math.round(cell * 0.8))
  const [status, setStatus] = useState<Status>('idle')
  const [stats, setStats] = useState({ score: 0, lines: 0, level: 1 })
  const [next, setNext] = useState(game.current.next)
  const [scores, setScores] = useState<Score[]>([])
  const [scoresError, setScoresError] = useState(false)
  const [name, setName] = useState('Player')
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState('')
  const [restored, setRestored] = useState(false)
  const [soundOn, setSoundOn] = useState(sound.soundOn)
  const [musicOn, setMusicOn] = useState(sound.musicOn)

  const toggleSound = useCallback(() => {
    sound.unlock()
    const on = !sound.soundOn
    sound.setSoundOn(on)
    setSoundOn(on)
  }, [])

  const toggleMusic = useCallback(() => {
    sound.unlock()
    const on = !sound.musicOn
    sound.setMusicOn(on)
    setMusicOn(on)
  }, [])

  // Browsers keep audio silent until the player acts: wake it on the first click or tap.
  useEffect(() => {
    const wake = () => sound.unlock()
    window.addEventListener('pointerdown', wake)
    return () => window.removeEventListener('pointerdown', wake)
  }, [])

  // Music plays only while a game is running, and stops on pause, game over and hide.
  useEffect(() => {
    if (status === 'playing' && soundOn && musicOn) sound.startMusic()
    else sound.stopMusic()
  }, [status, soundOn, musicOn])

  useEffect(() => () => sound.stopMusic(), [])

  useEffect(() => {
    sound.setLevel(stats.level)
  }, [stats.level])

  useEffect(() => {
    if (status === 'over') sound.gameOver()
  }, [status])

  const sync = useCallback(() => {
    const g = game.current
    // A new piece means the last one locked: mirror the game right away.
    if (g.piece !== lastPiece.current) {
      lastPiece.current = g.piece
      writeLocal(g)
    }
    if (g.status === 'over') clearLocal()
    setStatus((s) => (s === g.status ? s : g.status))
    setStats((s) => (s.score === g.score && s.lines === g.lines && s.level === g.level
      ? s
      : { score: g.score, lines: g.lines, level: g.level }))
    setNext((n) => (n === g.next ? n : g.next))
  }, [])

  const loadScores = useCallback(async () => {
    try {
      const res = await api.get(SCORES_PATH)
      setScores(unwrapScores(res))
      setScoresError(false)
    } catch {
      setScoresError(true)
    }
  }, [api])

  useEffect(() => {
    loadScores()
  }, [loadScores])

  // Continue where the player stopped: restore the newest copy (module, localStorage,
  // then the backend) and show it paused. Autosave stays off until the load settles, so
  // a failed read never lets a fresh game overwrite a good save.
  useEffect(() => {
    let alive = true
    const restore = (saved: SavedGame) => {
      game.current = { ...saved, status: 'paused', acc: 0 }
      lastPiece.current = game.current.piece
      hasSaved.current = true
      setRestored(true)
      sync()
    }
    ;(async () => {
      const local = readLocal()
      if (local && game.current.status === 'idle') {
        restore(local)
        ready.current = true
        return
      }
      for (let attempt = 0; attempt < LOAD_TRIES && alive; attempt++) {
        try {
          const saved = unwrapGame(await apiRef.current.get(GAME_PATH))
          if (alive && saved && game.current.status === 'idle') restore(saved)
          break
        } catch {
          await new Promise((resolve) => window.setTimeout(resolve, LOAD_RETRY_MS))
        }
      }
      if (alive) ready.current = true
    })()
    return () => { alive = false }
  }, [sync])

  const persist = useCallback(async () => {
    if (!ready.current) return
    if (saving.current) {
      // A save is running: run one more when it ends so the latest state is not dropped.
      again.current = true
      return
    }
    saving.current = true
    try {
      do {
        again.current = false
        const g = game.current
        if (g.status === 'playing' || g.status === 'paused') {
          if (g.piece) {
            try {
              await apiRef.current.put(GAME_PATH, { game: toSaved(g) })
            } catch {
              // The next autosave tries again.
            }
          }
        } else if (g.status === 'over' && hasSaved.current) {
          hasSaved.current = false
          try {
            await apiRef.current.del(GAME_PATH)
          } catch {
            hasSaved.current = true
          }
        }
      } while (again.current)
    } finally {
      saving.current = false
    }
  }, [])

  // Autosave while playing, and clear the save when the game ends.
  useEffect(() => {
    const id = window.setInterval(() => {
      const s = game.current.status
      if (s === 'playing') hasSaved.current = true
      if (s === 'playing' || s === 'over') persist()
    }, AUTOSAVE_MS)
    return () => window.clearInterval(id)
  }, [persist])

  // Mirror the moving piece into localStorage often, so an abrupt exit loses almost nothing.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (game.current.status === 'playing') writeLocal(game.current)
    }, LOCAL_SAVE_MS)
    return () => window.clearInterval(id)
  }, [])

  // Save at once on pause, game over, hide and close.
  useEffect(() => {
    if (status === 'paused') hasSaved.current = true
    if (status === 'paused' || status === 'over') persist()
  }, [status, persist])

  useEffect(() => {
    const onLeave = () => {
      const g = game.current
      if (g.status === 'playing') g.status = 'paused'
      writeLocal(g)
      if (g.piece && g.status === 'paused') hasSaved.current = true
      persist()
    }
    window.addEventListener('pagehide', onLeave)
    return () => {
      window.removeEventListener('pagehide', onLeave)
      onLeave()
    }
  }, [persist])

  // Size the board to the space available so the page never scrolls.
  useEffect(() => {
    const el = area.current
    if (!el) return
    const measure = () => {
      const byHeight = Math.floor((el.clientHeight - 8) / ROWS)
      // Padding (48) and the gap between board and panel (24) are not available to either.
      const room = el.clientWidth - 48 - 24
      let size = Math.min(MAX_CELL, byHeight)
      while (size > MIN_CELL && size * COLS + panelWidth(size) > room) size -= 1
      size = Math.max(MIN_CELL, size)
      cellRef.current = size
      setCell(size)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const paintBoard = useCallback(() => {
    const canvas = boardCanvas.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const size = cellRef.current
    const g = game.current
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#12151c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'
    ctx.lineWidth = 1
    for (let x = 1; x < COLS; x++) {
      ctx.beginPath()
      ctx.moveTo(x * size + 0.5, 0)
      ctx.lineTo(x * size + 0.5, ROWS * size)
      ctx.stroke()
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.beginPath()
      ctx.moveTo(0, y * size + 0.5)
      ctx.lineTo(COLS * size, y * size + 0.5)
      ctx.stroke()
    }
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const t = g.board[y][x]
        if (t) paintCell(ctx, x, y, size, COLORS[t])
      }
    }
    const p = g.piece
    if (p && g.status !== 'over') {
      const gy = ghostY(g)
      for (let r = 0; r < p.m.length; r++) {
        for (let c = 0; c < p.m[r].length; c++) {
          if (!p.m[r][c]) continue
          if (gy + r >= 0) paintCell(ctx, p.x + c, gy + r, size, COLORS[p.type], 0.22)
          if (p.y + r >= 0) paintCell(ctx, p.x + c, p.y + r, size, COLORS[p.type])
        }
      }
    }
  }, [])

  // Game loop: gravity plus drawing.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const frame = (t: number) => {
      const g = game.current
      const dt = Math.min(t - last, 250)
      last = t
      if (g.status === 'playing') {
        g.acc += dt
        const every = interval(g.level)
        while (g.acc >= every && g.status === 'playing') {
          g.acc -= every
          step(g)
        }
        sync()
      }
      paintBoard()
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [paintBoard, sync])

  // Next-piece preview.
  useEffect(() => {
    const canvas = nextCanvas.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const size = nextCell
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#12151c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const m = PIECES[next]
    const filled: [number, number][] = []
    m.forEach((row, r) => row.forEach((v, c) => { if (v) filled.push([c, r]) }))
    const xs = filled.map((f) => f[0])
    const ys = filled.map((f) => f[1])
    const w = Math.max(...xs) - Math.min(...xs) + 1
    const h = Math.max(...ys) - Math.min(...ys) + 1
    const ox = (canvas.width / size - w) / 2 - Math.min(...xs)
    const oy = (canvas.height / size - h) / 2 - Math.min(...ys)
    for (const [c, r] of filled) paintCell(ctx, c + ox, r + oy, size, COLORS[next])
  }, [next, nextCell])

  const startGame = useCallback(() => {
    const g = newGame('playing')
    spawn(g)
    game.current = g
    lastPiece.current = g.piece
    clearLocal()
    if (hasSaved.current) {
      hasSaved.current = false
      Promise.resolve(apiRef.current.del(GAME_PATH)).catch(() => {
        // The next autosave overwrites the old save anyway.
      })
    }
    setSaveState('idle')
    setSaveError('')
    setRestored(false)
    sync()
  }, [sync])

  const togglePause = useCallback(() => {
    const g = game.current
    if (g.status === 'playing') g.status = 'paused'
    else if (g.status === 'paused') g.status = 'playing'
    setRestored(false)
    sync()
  }, [sync])

  // Keyboard controls.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      sound.unlock()
      const g = game.current
      const key = e.key
      const lower = key.toLowerCase()
      if (lower === 'm') {
        if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault()
          toggleSound()
        }
        return
      }
      if (lower === 'p' || key === 'Escape') {
        if (e.repeat) return
        if (g.status === 'playing' || g.status === 'paused') {
          e.preventDefault()
          togglePause()
        }
        return
      }
      if (key === 'Enter' && (g.status === 'idle' || g.status === 'over')) {
        if (target && target.tagName === 'BUTTON') return
        e.preventDefault()
        startGame()
        return
      }
      if (g.status !== 'playing') return
      const handled = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' ', 'x', 'z']
      if (!handled.includes(key) && !handled.includes(lower)) return
      e.preventDefault()
      if (target && target.tagName === 'BUTTON') target.blur()
      if (key === 'ArrowLeft') shift(g, -1)
      else if (key === 'ArrowRight') shift(g, 1)
      else if (key === 'ArrowDown') {
        if (step(g, true)) g.acc = 0
      } else if (key === 'ArrowUp' || lower === 'x') {
        if (!e.repeat) turn(g, 1)
      } else if (lower === 'z') {
        if (!e.repeat) turn(g, -1)
      } else if (key === ' ') {
        if (!e.repeat) hardDrop(g)
      }
      sync()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [startGame, sync, togglePause, toggleSound])

  // Pause when the page is hidden.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && game.current.status === 'playing') {
        game.current.status = 'paused'
        writeLocal(game.current)
        sync()
      }
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [sync])

  const qualifies = status === 'over' && stats.score > 0
    && (scores.length < MAX_SCORES || stats.score > scores[scores.length - 1].score)

  const saveScore = async () => {
    if (saveState === 'saving') return
    setSaveState('saving')
    setSaveError('')
    // The finished game's numbers stay in state, so Save score can be pressed again.
    const entry = {
      name: name.trim() || 'Player',
      score: stats.score,
      lines: stats.lines,
      level: stats.level,
    }
    let lastError: unknown = null
    for (let attempt = 0; attempt < SAVE_TRIES; attempt++) {
      try {
        const res = await api.post(SCORES_PATH, entry)
        const list = unwrapScores(res)
        if (list.length > 0) {
          setScores(list)
          setScoresError(false)
        } else {
          await loadScores()
        }
        setSaveState('saved')
        return
      } catch (err) {
        lastError = err
        if (attempt < SAVE_TRIES - 1) {
          await new Promise((resolve) => window.setTimeout(resolve, SAVE_RETRY_MS))
        }
      }
    }
    setSaveError(saveErrorText(lastError))
    setSaveState('error')
  }

  const canPause = status === 'playing' || status === 'paused'
  const best = scores.length > 0 ? scores[0].score : 0
  const fontPx = textSize(cell)
  const guidePx = Math.max(11, fontPx - 3)

  return (
    <div className="flex flex-col h-full min-h-0">
      <PageHeader title="Tetris Break" subtitle="A quick game while your agent works" />
      <div ref={area} className="flex-1 min-h-0 px-6 pb-4 flex gap-6 items-start justify-center overflow-hidden">
        <div className="relative shrink-0" style={{ width: COLS * cell, height: ROWS * cell }}>
          <canvas
            ref={boardCanvas}
            width={COLS * cell}
            height={ROWS * cell}
            aria-label="Tetris board"
            style={{ display: 'block', borderRadius: 6, border: '1px solid rgba(255,255,255,0.12)' }}
          />
          {status !== 'playing' && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"
              style={{ background: 'rgba(10,12,16,0.78)', color: '#ffffff', borderRadius: 6, padding: 12 }}
            >
              {status === 'idle' && (
                <>
                  <div className="text-lg font-semibold">Ready?</div>
                  <div className="text-sm">New to Tetris? See How to play on the right.</div>
                  <Btn onClick={startGame} title="Start a new game (Enter)"><Play size={14} /> Start (Enter)</Btn>
                </>
              )}
              {status === 'paused' && (
                <>
                  <div className="text-lg font-semibold">Paused</div>
                  {restored && <div className="text-sm">Welcome back. Your game was saved.</div>}
                  <Btn onClick={togglePause} title="Go on with this game (P or Esc)"><Play size={14} /> Resume (P)</Btn>
                </>
              )}
              {status === 'over' && (
                <>
                  <div className="text-lg font-semibold">Game over</div>
                  <div className="text-sm">Score {stats.score}</div>
                  {qualifies && saveState !== 'saved' && (
                    <div className="flex flex-col items-center gap-2">
                      <div className="text-sm">New high score. Enter your name:</div>
                      <input
                        value={name}
                        maxLength={12}
                        aria-label="Name for the high score"
                        onChange={(e) => setName(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') saveScore() }}
                        className="px-2 py-1 text-sm rounded"
                        style={{ background: '#1f2430', color: '#ffffff', border: '1px solid rgba(255,255,255,0.25)', width: 150 }}
                      />
                      <Btn onClick={saveScore} disabled={saveState === 'saving'} aria-busy={saveState === 'saving'}>
                        {saveState === 'saving' && <Loader2 size={14} className="animate-spin" />}
                        Save score
                      </Btn>
                      {saveState === 'error' && (
                        <div className="text-xs" role="alert" style={{ maxWidth: COLS * cell - 24 }}>
                          The score was not saved: {saveError}. Press Save score to try again.
                        </div>
                      )}
                    </div>
                  )}
                  {saveState === 'saved' && <div className="text-sm">Score saved.</div>}
                  <Btn onClick={startGame} title="Start a new game (Enter)"><RotateCcw size={14} /> Play again (Enter)</Btn>
                </>
              )}
            </div>
          )}
        </div>

        <div
          className="flex flex-col gap-3 shrink-0 min-h-0"
          style={{ width: panelWidth(cell), height: ROWS * cell, fontSize: fontPx }}
        >
          <Card>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1" style={{ fontSize: fontPx }}>
              <span className="text-muted">Score</span><span className="font-semibold text-right">{stats.score}</span>
              <span className="text-muted">Level</span><span className="font-semibold text-right">{stats.level}</span>
              <span className="text-muted">Lines</span><span className="font-semibold text-right">{stats.lines}</span>
              <span className="text-muted">Best</span><span className="font-semibold text-right">{Math.max(best, stats.score)}</span>
            </div>
          </Card>

          <div className="flex items-center gap-3">
            <canvas
              ref={nextCanvas}
              width={nextCell * 5}
              height={nextCell * 3}
              aria-label="Next piece"
              style={{ borderRadius: 6, border: '1px solid rgba(255,255,255,0.12)' }}
            />
            <div className="flex flex-col gap-2">
              <Btn
                onClick={(e: React.MouseEvent<HTMLElement>) => { e.currentTarget.blur(); togglePause() }}
                disabled={!canPause}
                title={status === 'paused' ? 'Go on with this game (P or Esc)' : 'Stop the game for now (P or Esc)'}
              >
                {status === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                {status === 'paused' ? 'Resume' : 'Pause'}
              </Btn>
              <Btn
                onClick={(e: React.MouseEvent<HTMLElement>) => { e.currentTarget.blur(); startGame() }}
                title={status === 'idle' ? 'Start a new game (Enter)' : 'Throw this game away and start again'}
              >
                <RotateCcw size={14} /> {status === 'idle' ? 'Start' : 'Restart'}
              </Btn>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Btn
              onClick={(e: React.MouseEvent<HTMLElement>) => { e.currentTarget.blur(); toggleSound() }}
              aria-pressed={soundOn}
              title="Turn all sound on or off (M)"
            >
              {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {soundOn ? 'Sound on' : 'Sound off'}
            </Btn>
            <Btn
              onClick={(e: React.MouseEvent<HTMLElement>) => { e.currentTarget.blur(); toggleMusic() }}
              aria-pressed={musicOn}
              disabled={!soundOn}
              title={soundOn ? 'Turn the background music on or off' : 'Turn Sound on first to hear music'}
            >
              <Music size={14} />
              {musicOn ? 'Music on' : 'Music off'}
            </Btn>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden">
            <Card>
              <CardTitle>High scores</CardTitle>
              {scoresError && <p className="text-muted" style={{ fontSize: fontPx - 2 }}>Scores could not be loaded.</p>}
              {!scoresError && scores.length === 0 && <p className="text-muted" style={{ fontSize: fontPx - 2 }}>No scores yet. Be the first.</p>}
              <ol className="flex flex-col gap-0.5" style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: fontPx - 2 }}>
                {scores.map((s, i) => (
                  <li key={`${s.name}-${s.score}-${i}`} className="flex justify-between gap-2">
                    <span>{i + 1}. {s.name}</span>
                    <span className="text-muted">L{s.level} · {s.score}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>

          <div className="shrink-0">
            <Card>
              <CardTitle>How to play</CardTitle>
              <div className="flex flex-col gap-1" style={{ fontSize: guidePx }}>
                <p style={{ margin: 0 }}>Fill a full row to clear it. Do not let the blocks reach the top.</p>
                <ul
                  aria-label="Keyboard controls"
                  className="flex flex-col gap-0.5"
                  style={{ listStyle: 'none', padding: 0, margin: 0 }}
                >
                  {CONTROLS.map((c) => (
                    <li key={c.does} className="flex items-center gap-2">
                      <span className="flex gap-1 shrink-0" style={{ width: '5.6em' }}>
                        {c.keys.map((k) => <KeyCap key={k} label={k} />)}
                      </span>
                      <span>{c.does}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-muted" style={{ margin: 0 }}>
                  The faint shadow shows where the piece will land. The box above shows the next piece.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
