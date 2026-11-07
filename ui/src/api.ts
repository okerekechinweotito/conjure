// Calls to Conjure's own backend. The gateway forwards /apps/conjure/api/<path> to the
// backend as /api/<path> and signs each request, so the page needs no token of its own.
export const API_BASE = '/apps/conjure/api'

export class ApiError extends Error {
  status: number
  code: string
  body: Record<string, unknown>
  constructor(status: number, body: Record<string, unknown>) {
    super(String(body.error ?? `HTTP ${status}`))
    this.status = status
    this.code = String(body.code ?? '')
    this.body = body
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (!res.ok) throw new ApiError(res.status, data)
  return data as T
}

export const api = {
  get: <T>(path: string) => call<T>('GET', path),
  post: <T>(path: string, body: unknown = {}) => call<T>('POST', path, body),
}

export interface Ingredient {
  id: string
  label: string
  level: 'full' | 'unchecked'
  explain: string
  needs: string[]
  checks: string[]
  reason?: string
}

export interface Spell {
  id: string
  name: string
  summary: string
  description: string
  ingredients: string[]
  options: { backendRuntime?: 'python' | 'node'; os?: string[]; lifecycle?: string }
  showcase?: boolean
}

export interface Selections {
  ingredients: string[]
  backendRuntime: 'python' | 'node'
  os: string[]
  lifecycle: 'gateway' | 'app'
  letConjureDecide: boolean
}

export interface DocsStatus {
  stale: boolean
  staleDays: number
  pages: Array<{ path: string; ageDays: number | null; stale: boolean }>
}
