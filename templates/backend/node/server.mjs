// $display_name backend: a Kiro Crew app backend (Node standard library only).
//
// Crew starts this process with PORT, KIROCREW_APP_NAME and KIROCREW_PROXY_SECRET set,
// and forwards /apps/$name/api/<path> here as /api/<path>. Every request except
// /health must carry a valid X-KiroCrew-Proxy signature from the gateway.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'

const PORT = Number(process.env.PORT || 9100)
const APP_NAME = process.env.KIROCREW_APP_NAME || '$name'
const SECRET = process.env.KIROCREW_PROXY_SECRET || ''
const MAX_SKEW_S = 60

export function verifyProxy(method, target, body, header, secret = SECRET, now = Date.now() / 1000) {
  if (!secret || !header || !header.includes(':')) return false
  const [ts, sig] = [header.slice(0, header.indexOf(':')), header.slice(header.indexOf(':') + 1)]
  if (!/^\d+$/.test(ts) || Math.abs(now - Number(ts)) > MAX_SKEW_S) return false
  const bodyHash = createHash('sha256').update(body || Buffer.alloc(0)).digest('hex')
  const expected = createHmac('sha256', secret).update(`${ts}:${method}:${target}:${bodyHash}`).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(sig)
  return a.length === b.length && timingSafeEqual(a, b)
}

const routes = {
  'GET /api/status': () => [200, { app: APP_NAME, ok: true }],
}

function send(res, code, data) {
  const raw = JSON.stringify(data)
  res.writeHead(code, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(raw) })
  res.end(raw)
}

const server = createServer((req, res) => {
  const chunks = []
  req.on('data', (c) => chunks.push(c))
  req.on('end', () => {
    const body = Buffer.concat(chunks)
    const path = req.url.split('?')[0]
    if (req.method === 'GET' && path === '/health') return send(res, 200, { status: 'ok', app: APP_NAME })
    if (!verifyProxy(req.method, req.url, body, req.headers['x-kirocrew-proxy'] || '')) {
      return send(res, 401, { error: 'unsigned request' })
    }
    const fn = routes[`${req.method} ${path}`]
    if (!fn) return send(res, 404, { error: 'not found' })
    const [code, data] = fn(body)
    return send(res, code, data)
  })
})

server.listen(PORT, '127.0.0.1', () => console.log(`${APP_NAME} backend on 127.0.0.1:${PORT}`))
