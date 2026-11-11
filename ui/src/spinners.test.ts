import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Every button that waits on the backend shows a spinner and sets aria-busy (the owner asked for
// this on all buttons). A button is "waiting" when its disabled state uses a busy flag.
const BUSY = /disabled=\{[^}]*\b(busy|working|sending|syncing|picking|starting)\b/

function buttonTags(src: string): string[] {
  const out: string[] = []
  let i = src.indexOf('<button')
  while (i !== -1) {
    let depth = 0
    let j = i
    for (; j < src.length; j++) {
      if (src[j] === '{') depth++
      else if (src[j] === '}') depth--
      else if (src[j] === '>' && depth === 0) break
    }
    out.push(src.slice(i, j + 1))
    i = src.indexOf('<button', j)
  }
  return out
}

describe('spinners', () => {
  it('every waiting button sets aria-busy', () => {
    const dir = __dirname
    const missing: string[] = []
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.tsx') && !n.includes('.test.'))) {
      for (const tag of buttonTags(readFileSync(join(dir, f), 'utf8'))) {
        if (BUSY.test(tag) && !/aria-busy=/.test(tag)) missing.push(`${f}: ${tag.slice(0, 90)}`)
      }
    }
    expect(missing).toEqual([])
  })
})
