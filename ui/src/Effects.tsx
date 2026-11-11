import { useEffect, useState } from 'react'
import plainGhost from './assets/ghost-plain.png'
import stitchedGhost from './assets/ghost-stitched.png'
import skeletonGhost from './assets/ghost-skeleton.png'
// Inlined so the single ESM bundle carries its own styles.
import effectsCss from './effects.css?inline'

// Cosmetic Halloween effects (requirements 18.10-18.12). Nothing here catches a click.
export type EffectsLevel = 'off' | 'calm' | 'full'

export const EFFECTS_KEY = 'conjure.effects'
const LEVELS: { id: EffectsLevel; label: string; tip: string }[] = [
  { id: 'off', label: 'Off', tip: 'No effects' },
  { id: 'calm', label: 'Calm', tip: 'Cobwebs, moon, candles and fog' },
  { id: 'full', label: 'Full', tip: 'Adds thunder, bats, a spider, eyes, a crow and ghosts' },
]

export function readLevel(): EffectsLevel {
  try {
    const v = window.localStorage.getItem(EFFECTS_KEY)
    return v === 'off' || v === 'calm' || v === 'full' ? v : 'full'
  } catch {
    return 'full'
  }
}

export function useEffectsLevel(): [EffectsLevel, (l: EffectsLevel) => void] {
  const [level, setLevel] = useState<EffectsLevel>(() => readLevel())
  const set = (l: EffectsLevel) => {
    setLevel(l)
    try {
      window.localStorage.setItem(EFFECTS_KEY, l)
    } catch {
      // storage may be off; the choice lasts for this visit
    }
  }
  return [level, set]
}

function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)'
  const get = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches
  const [reduced, setReduced] = useState(get)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia(query)
    const on = () => setReduced(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return reduced
}

// An effect that shows for `dur` ms: first after `first` ms, then every `min`-`max` ms.
// The element mounts only while active, so its animation starts fresh each time.
export function useTimedEffect(on: boolean, first: number, min: number, max: number, dur: number): boolean {
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (!on) {
      setActive(false)
      return
    }
    let t: ReturnType<typeof setTimeout>
    const run = (delay: number) => {
      t = setTimeout(() => {
        setActive(true)
        t = setTimeout(() => {
          setActive(false)
          run(min + Math.random() * (max - min))
        }, dur)
      }, delay)
    }
    run(first)
    return () => clearTimeout(t)
  }, [on, first, min, max, dur])
  return active
}

// Thunder: at most every 40 s (requirement 18.12). Two hard-cut flashes in 0.9 s, then rain.
export const THUNDER = { first: 8_000, min: 40_000, max: 90_000, dur: 3_500 }

export function EffectsSwitch({ level, onChange }: { level: EffectsLevel; onChange: (l: EffectsLevel) => void }) {
  return (
    <div className="cj-spook" role="group" aria-label="Spook level">
      <span className="cj-small cj-muted">Spook</span>
      {LEVELS.map((l) => (
        <button key={l.id} type="button" className="cj-spook-btn" aria-pressed={level === l.id} title={l.tip} onClick={() => onChange(l.id)}>
          {l.label}
        </button>
      ))}
    </div>
  )
}

// Two candles that sit beside the page title.
export function Candles({ level }: { level: EffectsLevel }) {
  if (level === 'off') return null
  return (
    <span className="cj-fx-candles" aria-hidden="true">
      {[0, 1].map((i) => (
        <svg key={i} className="cj-fx-candle" data-i={i} width="10" height="22" viewBox="0 0 10 22">
          <ellipse className="cj-fx-flame" cx="5" cy="5" rx="2.6" ry="4.4" />
          <rect x="3.2" y="8" width="3.6" height="1.4" className="cj-fx-wick" />
          <rect x="1.5" y="9" width="7" height="13" rx="1" className="cj-fx-wax" />
        </svg>
      ))}
    </span>
  )
}

function Cobweb({ side }: { side: 'left' | 'right' }) {
  const spokes = [0, 18, 36, 54, 72, 90].map((d) => (d * Math.PI) / 180)
  const at = (r: number, a: number) => [r * Math.cos(a), r * Math.sin(a)]
  const rings = [22, 42, 62, 84].map((r) => {
    let d = ''
    spokes.forEach((a, i) => {
      const [x, y] = at(r, a)
      if (i === 0) d += `M${x.toFixed(1)} ${y.toFixed(1)}`
      else {
        const [cx, cy] = at(r * 0.86, (a + spokes[i - 1]) / 2)
        d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`
      }
    })
    return d
  })
  return (
    <svg className="cj-fx-web" data-side={side} width="96" height="96" viewBox="0 0 100 100">
      {spokes.map((a, i) => {
        const [x, y] = at(110, a)
        return <line key={i} x1="0" y1="0" x2={x} y2={y} />
      })}
      {rings.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}

const BAT = 'M0 6 C4 0 8 3 12 5 C13 2 15 1 16 3 C17 1 19 2 20 5 C24 3 28 0 32 6 C28 7 25 10 21 9 L16 12 L11 9 C7 10 4 7 0 6Z'

function Bats() {
  return (
    <div className="cj-fx-bats">
      {[0, 1, 2].map((i) => (
        <span key={i} className="cj-fx-bat" data-i={i}>
          <svg width="32" height="12" viewBox="0 0 32 12">
            <path d={BAT} />
          </svg>
        </span>
      ))}
    </div>
  )
}

function Spider() {
  return (
    <div className="cj-fx-spider">
      <svg width="24" height="110" viewBox="0 0 24 110">
        <line x1="12" y1="0" x2="12" y2="92" className="cj-fx-thread" />
        <g className="cj-fx-spider-body">
          {[-1, 1].map((s) =>
            [0, 1, 2, 3].map((k) => <path key={`${s}${k}`} d={`M12 ${96 + k * 2} q${s * 6} ${-4 + k * 2} ${s * 10} ${k * 3 - 1}`} />),
          )}
          <circle cx="12" cy="94" r="3" />
          <ellipse cx="12" cy="100" rx="4.5" ry="5.5" />
        </g>
      </svg>
    </div>
  )
}

function Eyes() {
  return (
    <div className="cj-fx-eyes">
      {[0, 1, 2].map((i) => (
        <svg key={i} className="cj-fx-eyepair" data-i={i} width="20" height="8" viewBox="0 0 20 8">
          <ellipse cx="4" cy="4" rx="3" ry="2.6" />
          <ellipse cx="16" cy="4" rx="3" ry="2.6" />
        </svg>
      ))}
    </div>
  )
}

function Crow() {
  return (
    <svg className="cj-fx-crow" width="34" height="26" viewBox="0 0 34 26">
      <path d="M4 14 C8 8 16 7 21 9 L25 6 C28 5 30 6 31 8 L34 9 L30 10 C29 14 26 17 21 18 L14 19 L6 24 L8 19 C5 18 3 16 4 14Z" />
      <line x1="17" y1="19" x2="16" y2="26" />
      <line x1="21" y1="18" x2="22" y2="26" />
      <circle cx="28" cy="8" r="0.9" className="cj-fx-crow-eye" />
    </svg>
  )
}

function Moon({ crow }: { crow: boolean }) {
  return (
    <div className="cj-fx-moon">
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="17" className="cj-fx-moon-disc" />
        <circle cx="14" cy="15" r="3" className="cj-fx-crater" />
        <circle cx="25" cy="25" r="4" className="cj-fx-crater" />
        <circle cx="26" cy="12" r="2" className="cj-fx-crater" />
      </svg>
      <svg className="cj-fx-cloud" width="56" height="18" viewBox="0 0 56 18">
        <rect x="0" y="8" width="56" height="10" rx="5" />
        <circle cx="18" cy="9" r="8" />
        <circle cx="32" cy="7" r="7" />
      </svg>
      {crow && <Crow />}
    </div>
  )
}

function Fog() {
  return (
    <div className="cj-fx-fog">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="cj-fx-mist" data-i={i} />
      ))}
    </div>
  )
}

function Rain() {
  return (
    <div className="cj-fx-rain">
      {Array.from({ length: 28 }, (_, i) => (
        <span key={i} className="cj-fx-drop" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${((i * 13) % 10) / 20}s` }} />
      ))}
    </div>
  )
}

const BOLT = 'M18 0 L4 30 L14 30 L6 58 L28 22 L17 22 L26 0Z'

function Thunder() {
  return (
    <>
      <div className="cj-fx-flash" data-testid="fx-flash" />
      <svg className="cj-fx-bolt cj-fx-lit" width="30" height="58" viewBox="0 0 30 58">
        <path d={BOLT} />
      </svg>
      <div className="cj-fx-lit-ghosts cj-fx-lit">
        <img src={plainGhost} alt="" height={40} />
        <img src={stitchedGhost} alt="" height={40} />
        <img src={skeletonGhost} alt="" height={40} />
      </div>
      <Rain />
    </>
  )
}

function PeekGhosts() {
  return (
    <>
      <img className="cj-fx-peek" data-i="0" src={plainGhost} alt="" height={56} />
      <span className="cj-fx-peek cj-fx-peek-pair" data-i="1">
        <img src={stitchedGhost} alt="" height={56} />
        <img src={skeletonGhost} alt="" height={56} />
      </span>
    </>
  )
}

// The effects layer. It sits behind the panes, except the flash and the peeking ghosts, which
// pass over them for a moment. Under reduced motion only the still effects show.
export function Effects({ level }: { level: EffectsLevel }) {
  const reduced = useReducedMotion()
  const timed = level === 'full' && !reduced
  const thunder = useTimedEffect(timed, THUNDER.first, THUNDER.min, THUNDER.max, THUNDER.dur)
  const bats = useTimedEffect(timed, 20_000, 60_000, 120_000, 7_000)
  const eyes = useTimedEffect(timed, 12_000, 25_000, 50_000, 5_000)
  const ghosts = useTimedEffect(timed, 30_000, 90_000, 180_000, 4_000)
  const spider = useTimedEffect(timed, 45_000, 150_000, 300_000, 8_000)
  const crow = useTimedEffect(timed, 70_000, 180_000, 360_000, 10_000)
  return (
    <>
      <style>{effectsCss}</style>
      {level !== 'off' && (
        <div className="cj-fx" data-testid="fx" data-reduced={reduced} aria-hidden="true">
          <Cobweb side="left" />
          <Cobweb side="right" />
          <Moon crow={crow} />
          <Fog />
          {thunder && <Thunder />}
          {bats && <Bats />}
          {eyes && <Eyes />}
          {spider && <Spider />}
          {ghosts && <PeekGhosts />}
        </div>
      )}
    </>
  )
}
