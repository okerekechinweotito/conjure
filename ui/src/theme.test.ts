import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PAIRS, PALETTE, contrast } from './tokens'

const SRC = join(__dirname)

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(join(dir, e.name)) : /\.(css|tsx?)$/.test(e.name) ? [join(dir, e.name)] : [],
  )
}

describe('theme', () => {
  for (const mode of ['dark', 'light'] as const) {
    it(`every drawn pair meets WCAG AA in ${mode} mode`, () => {
      for (const [fg, bg, min] of PAIRS) {
        const ratio = contrast(PALETTE[mode][fg], PALETTE[mode][bg])
        expect(ratio, `${fg} on ${bg}: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(min)
      }
    })
  }

  it('uses no gradients anywhere in the UI source', () => {
    const offenders = sources(SRC).filter((f) => !f.endsWith('theme.test.ts') && /(linear|radial|conic)-gradient/.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })

  it('animates only progress (ghost float, stage spinner) and turns it off for reduced motion', () => {
    const css = readFileSync(join(SRC, 'theme.css'), 'utf8')
    expect(css.match(/@keyframes/g)).toHaveLength(2)
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*{\s*\.conjure \.cj-ghost\[data-running='true'\] { animation: none; }\s*\.conjure \.cj-spin { animation: none; }/)
    expect(css).not.toMatch(/fade|opacity\s*:\s*0[;\s]/)
  })
})
