import { vi } from 'vitest'

export type Route = (body: unknown) => { status?: number; json: unknown }

// A fetch stand-in keyed by "METHOD /path" (path after /apps/conjure/api). Records every call.
export function mockFetch(routes: Record<string, Route | unknown>) {
  const calls: Array<{ method: string; path: string; body: unknown }> = []
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    const path = url.replace('/apps/conjure/api', '')
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, path, body })
    const key = `${method} ${path}`
    const route = routes[key] ?? routes[`${method} ${path.split('?')[0]}`]
    if (route === undefined) return new Response(JSON.stringify({ error: `no route ${key}` }), { status: 404 })
    const isResponse = (r: unknown): r is { status: number; json: unknown } =>
      typeof r === 'object' && r !== null && 'status' in r && 'json' in r
    const out = typeof route === 'function' ? (route as Route)(body) : isResponse(route) ? route : { json: route }
    return new Response(JSON.stringify(out.json), { status: out.status ?? 200 })
  })
  vi.stubGlobal('fetch', fn)
  return calls
}

export const INGREDIENTS = [
  { id: 'agent', label: 'Agent', level: 'full', explain: 'A named agent', needs: [], checks: [] },
  { id: 'cron', label: 'Scheduled job', level: 'full', explain: 'Runs on a timer', needs: [], checks: [] },
  { id: 'backend', label: 'Backend', level: 'full', explain: 'An HTTP server', needs: [], checks: [] },
  { id: 'file-menu', label: 'File-menu action', level: 'full', explain: 'A file menu row', needs: ['backend'], checks: [] },
  { id: 'self-managed', label: 'Self-managed app', level: 'unchecked', explain: 'Outside program', needs: [], checks: [], reason: 'Your own program must start and register.' },
]

export const SPELLS = [
  {
    id: 'pumpkin-snake', name: 'Pumpkin Snake', summary: 'A Snake game in the side panel', showcase: true,
    description: 'Every weekday at 7:00, an agent writes a digest.', ingredients: ['agent', 'cron'],
    options: { backendRuntime: 'python', os: ['macos', 'linux'] },
  },
]

export const BASE_ROUTES = {
  'GET /ingredients': { ingredients: INGREDIENTS },
  'GET /spells': { spells: SPELLS },
  'GET /docs/status': { stale: false, staleDays: 30, pages: [] },
  'GET /builds': { builds: [] },
}
