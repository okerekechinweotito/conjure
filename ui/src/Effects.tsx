import { createContext, useContext, useEffect, useState } from 'react'
import plainGhost from './assets/ghost-plain.png'
import stitchedGhost from './assets/ghost-stitched.png'
import skeletonGhost from './assets/ghost-skeleton.png'
// Inlined so the single ESM bundle carries its own styles.
import effectsCss from './effects.css?inline'

// Cosmetic Halloween effects (requirements 18.10-18.12). Nothing here catches a click.
export type EffectsLevel = 'on' | 'off'

export const EFFECTS_KEY = 'conjure.effects'

export function readLevel(): EffectsLevel {
  try {
    return window.localStorage.getItem(EFFECTS_KEY) === 'off' ? 'off' : 'on'
  } catch {
    return 'on'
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

// Lets the chat pane show the ghosts above the chat box while effects are on.
export const EffectsContext = createContext<EffectsLevel>('off')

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

// Thunder: never more often than every 4 s (requirement 18.12). Two hard-cut flashes in 0.9 s,
// then heavy rain for the rest of the strike.
export const THUNDER = { first: 1_000, min: 4_000, max: 7_000, dur: 4_000 }
// [first seen, shortest gap, longest gap, how long it lasts], in ms. Everything shows within 5 s.
export const TIMING = {
  eyes: [500, 2_000, 4_000, 5_000],
  bats: [1_500, 2_000, 5_000, 6_000],
  peek: [2_000, 3_000, 7_000, 4_000],
  crow: [2_500, 3_000, 7_000, 9_000],
  spider: [3_000, 4_000, 9_000, 8_000],
  flock: [3_500, 4_000, 8_000, 9_000],
  drifter: [4_000, 4_000, 9_000, 10_000],
  witch: [4_500, 5_000, 10_000, 6_000],
} as const

// The moon's moods, each held for MOOD_MS and cut to the next with no fade.
export const MOODS = ['pale', 'blood', 'face', 'eclipse', 'sick', 'face'] as const
export type Mood = (typeof MOODS)[number]
export const MOOD_MS = 2_000

function useMood(on: boolean): Mood {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!on) {
      setI(0)
      return
    }
    const t = setInterval(() => setI((n) => (n + 1) % MOODS.length), MOOD_MS)
    return () => clearInterval(t)
  }, [on])
  return MOODS[i]
}

export function EffectsSwitch({ level, onChange }: { level: EffectsLevel; onChange: (l: EffectsLevel) => void }) {
  const on = level === 'on'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="cj-spook"
      title={on ? 'Turn the spooky effects off' : 'Turn the spooky effects on'}
      onClick={() => onChange(on ? 'off' : 'on')}
    >
      <span className="cj-spook-track" aria-hidden="true">
        <span className="cj-spook-knob" />
      </span>
      Spook {on ? 'on' : 'off'}
    </button>
  )
}

// Two candles that sit beside the page title.
export function Candles({ level }: { level: EffectsLevel }) {
  if (level === 'off') return null
  return (
    <span className="cj-fx-candles" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <svg key={i} className="cj-fx-candle" data-i={i} width="10" height="22" viewBox="0 0 10 22">
          <ellipse className="cj-fx-flame" cx="5" cy="5" rx="2.6" ry="4.4" />
          <rect x="3.2" y="8" width="3.6" height="1.4" className="cj-fx-wick" />
          <rect x="1.5" y="9" width="7" height="13" rx="1" className="cj-fx-wax" />
        </svg>
      ))}
    </span>
  )
}

// The three Conjure ghosts that stay on the page (requirement 18.11): at the bottom left, behind
// the panes, and as a small trio at the right of the header.
export function StandingGhosts({ place }: { place: 'bottom' | 'header' }) {
  const level = useContext(EffectsContext)
  if (level === 'off') return null
  const h = place === 'bottom' ? 44 : 34
  return (
    <div className="cj-ghosts-stand" data-place={place} aria-hidden="true" data-testid={`ghosts-${place}`}>
      <img src={plainGhost} alt="" height={h} data-i="0" />
      <span className="cj-ghosts-pair">
        <img src={stitchedGhost} alt="" height={h} data-i="1" />
        <img src={skeletonGhost} alt="" height={h} data-i="2" />
      </span>
    </div>
  )
}

function Cobweb({ side }: { side: 'left' | 'right' }) {
  const spokes = [0, 15, 30, 45, 60, 75, 90].map((d) => (d * Math.PI) / 180)
  const at = (r: number, a: number) => [r * Math.cos(a), r * Math.sin(a)]
  const rings = [16, 32, 50, 70, 92].map((r) => {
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
    <svg className="cj-fx-web" data-side={side} width="130" height="130" viewBox="0 0 100 100">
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
const BATS = [
  { top: 14, delay: 0, w: 32 },
  { top: 34, delay: 0.4, w: 22 },
  { top: 6, delay: 0.8, w: 26 },
  { top: 52, delay: 1.2, w: 18 },
  { top: 24, delay: 1.7, w: 28 },
  { top: 44, delay: 2.1, w: 20 },
  { top: 10, delay: 2.6, w: 24 },
]

function Bats() {
  return (
    <div className="cj-fx-bats">
      {BATS.map((b, i) => (
        <span key={i} className="cj-fx-bat" style={{ top: b.top, animationDelay: `${b.delay}s` }}>
          <svg width={b.w} height={(b.w * 12) / 32} viewBox="0 0 32 12">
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
          <circle cx="10.6" cy="93.4" r="0.8" className="cj-fx-spider-eye" />
          <circle cx="13.4" cy="93.4" r="0.8" className="cj-fx-spider-eye" />
        </g>
      </svg>
    </div>
  )
}

const EYES = [
  { bottom: 4, left: '18%' },
  { bottom: 4, left: '47%' },
  { bottom: 4, left: '76%' },
  { top: 20, left: '30%' },
  { top: 18, left: '82%' },
]

function Eyes() {
  return (
    <div className="cj-fx-eyes">
      {EYES.map((e, i) => (
        <svg key={i} className="cj-fx-eyepair" style={{ ...e, animationDelay: `${i * 0.4}s` }} data-i={i} width="20" height="8" viewBox="0 0 20 8">
          <ellipse cx="4" cy="4" rx="3" ry="2.6" />
          <ellipse cx="16" cy="4" rx="3" ry="2.6" />
        </svg>
      ))}
    </div>
  )
}

const CROW = 'M4 14 C8 8 16 7 21 9 L25 6 C28 5 30 6 31 8 L34 9 L30 10 C29 14 26 17 21 18 L14 19 L6 24 L8 19 C5 18 3 16 4 14Z'

function CrowShape({ className, width = 34 }: { className: string; width?: number }) {
  return (
    <svg className={className} width={width} height={(width * 26) / 34} viewBox="0 0 34 26">
      <path d={CROW} />
      <line x1="17" y1="19" x2="16" y2="26" />
      <line x1="21" y1="18" x2="22" y2="26" />
      <circle cx="28" cy="8" r="0.9" className="cj-fx-crow-eye" />
    </svg>
  )
}

function Flock() {
  return (
    <div className="cj-fx-flock">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="cj-fx-flyer" style={{ top: 8 + ((i * 17) % 40), animationDelay: `${i * 0.5}s` }}>
          <CrowShape className="cj-fx-crow-fly" width={26 - i * 3} />
        </span>
      ))}
    </div>
  )
}

const WITCH =
  'M0 22 L44 18 L44 20 L0 24Z M44 15 L56 12 L58 19 L56 26 L44 23Z M14 19 L20 6 L24 4 L28 6 L30 19Z M18 6 L22 -6 L23 -10 L26 -4 L30 4Z M24 4 L32 9 L30 11 L24 8Z M20 19 L16 30 L19 30 L24 19Z'

function Moon({ mood, crow, witch }: { mood: Mood; crow: boolean; witch: boolean }) {
  return (
    <div className="cj-fx-moon" data-mood={mood} data-testid="fx-moon">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="31" className="cj-fx-halo" />
        <circle cx="32" cy="32" r="24" className="cj-fx-moon-disc" />
        <circle cx="24" cy="25" r="4" className="cj-fx-crater" />
        <circle cx="40" cy="40" r="5" className="cj-fx-crater" />
        <circle cx="41" cy="21" r="2.6" className="cj-fx-crater" />
        {mood === 'face' && (
          <g className="cj-fx-moon-face">
            <path d="M20 26 L28 23 L27 30Z" />
            <path d="M44 26 L36 23 L37 30Z" />
            <path d="M19 37 L23 41 L26 38 L29 42 L32 38 L35 42 L38 38 L41 41 L45 37 L42 46 L22 46Z" />
          </g>
        )}
        {mood === 'eclipse' && (
          <>
            <clipPath id="cj-moon-clip">
              <circle cx="32" cy="32" r="24" />
            </clipPath>
            <g clipPath="url(#cj-moon-clip)">
              <circle cx="32" cy="32" r="24" className="cj-fx-shadow" />
            </g>
          </>
        )}
      </svg>
      <svg className="cj-fx-cloud" width="72" height="22" viewBox="0 0 72 22">
        <rect x="0" y="10" width="72" height="12" rx="6" />
        <circle cx="22" cy="11" r="10" />
        <circle cx="40" cy="8" r="8" />
        <circle cx="54" cy="12" r="7" />
      </svg>
      {witch && (
        <svg className="cj-fx-witch" width="60" height="42" viewBox="0 -12 60 44">
          <path d={WITCH} />
        </svg>
      )}
      {crow && <CrowShape className="cj-fx-crow" />}
    </div>
  )
}

function Graveyard() {
  const stones = [3, 11, 19, 33, 52, 64, 79, 90, 97]
  return (
    <div className="cj-fx-graves">
      {stones.map((x, i) => (
        <svg key={i} className="cj-fx-stone" style={{ left: `${x}%` }} width={i % 3 === 0 ? 26 : 20} height={i % 3 === 0 ? 34 : 26} viewBox="0 0 20 26">
          {i % 4 === 1 ? <path d="M8 0 H12 V7 H18 V11 H12 V26 H8 V11 H2 V7 H8Z" /> : <path d="M0 26 V9 Q0 0 10 0 Q20 0 20 9 V26Z" />}
        </svg>
      ))}
      <svg className="cj-fx-tree" width="90" height="120" viewBox="0 0 90 120">
        <path d="M40 120 L42 70 L20 40 L12 42 L22 36 L10 20 L26 34 L44 62 L46 30 L36 14 L48 26 L52 4 L54 30 L50 64 L70 38 L84 32 L72 42 L56 70 L52 120Z" />
      </svg>
    </div>
  )
}

function Fog() {
  return (
    <div className="cj-fx-fog">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="cj-fx-mist" data-i={i} />
      ))}
    </div>
  )
}

function Rain() {
  return (
    <div className="cj-fx-rain">
      {Array.from({ length: 70 }, (_, i) => (
        <span key={i} className="cj-fx-drop" style={{ left: `${(i * 37) % 104 - 2}%`, animationDelay: `${((i * 13) % 20) / 40}s`, height: 18 + ((i * 7) % 16) }} />
      ))}
    </div>
  )
}

const BOLT = 'M18 0 L4 30 L14 30 L6 58 L10 58 L2 90 L28 44 L17 44 L30 18 L20 18 L26 0Z'

function Thunder() {
  // New spots on every strike: the component mounts fresh each time.
  const [spots] = useState(() => [8 + Math.random() * 30, 52 + Math.random() * 38])
  return (
    <>
      <div className="cj-fx-flash" data-testid="fx-flash" />
      {spots.map((x, i) => (
        <svg key={i} className="cj-fx-bolt cj-fx-lit" style={{ left: `${x}%` }} width={i ? 30 : 44} height={i ? 90 : 132} viewBox="0 0 30 90">
          <path d={BOLT} />
        </svg>
      ))}
      <div className="cj-fx-lit-ghosts cj-fx-lit">
        <img src={plainGhost} alt="" height={48} />
        <img src={stitchedGhost} alt="" height={48} />
        <img src={skeletonGhost} alt="" height={48} />
      </div>
      <Rain />
    </>
  )
}

function PeekGhosts() {
  return (
    <>
      <img className="cj-fx-peek" data-i="0" src={plainGhost} alt="" height={64} />
      <span className="cj-fx-peek cj-fx-peek-pair" data-i="1">
        <img src={stitchedGhost} alt="" height={64} />
        <img src={skeletonGhost} alt="" height={64} />
      </span>
    </>
  )
}

// Red eyes that watch from the dark of the Crypt column. They stay and blink now and then.
const RAIL_EYES = [
  { top: '40%', left: 34, dur: 4.2, delay: 0 },
  { top: '57%', left: 118, dur: 5.6, delay: -2 },
  { top: '73%', left: 62, dur: 3.7, delay: -1 },
]

function RailEyes() {
  return (
    <div className="cj-fx-rail-eyes">
      {RAIL_EYES.map((e, i) => (
        <svg key={i} className="cj-fx-red-eyes" style={{ top: e.top, left: e.left, animationDuration: `${e.dur}s`, animationDelay: `${e.delay}s` }} width="34" height="14" viewBox="0 0 34 14">
          <ellipse cx="8" cy="7" rx="8" ry="6" className="cj-fx-red-glow" />
          <ellipse cx="26" cy="7" rx="8" ry="6" className="cj-fx-red-glow" />
          <path d="M2 7 Q8 1 14 7 Q8 11 2 7Z" className="cj-fx-red-eye" />
          <path d="M20 7 Q26 1 32 7 Q26 11 20 7Z" className="cj-fx-red-eye" />
          <ellipse cx="8" cy="6.6" rx="0.9" ry="2.6" className="cj-fx-slit" />
          <ellipse cx="26" cy="6.6" rx="0.9" ry="2.6" className="cj-fx-slit" />
        </svg>
      ))}
    </div>
  )
}

function useTimed(on: boolean, k: keyof typeof TIMING) {
  const [first, min, max, dur] = TIMING[k]
  return useTimedEffect(on, first, min, max, dur)
}

// The effects layer. It sits behind the panes, except the flash and the peeking ghosts, which
// pass over them for a moment. Under reduced motion only the still effects show.
export function Effects({ level }: { level: EffectsLevel }) {
  const reduced = useReducedMotion()
  const live = level === 'on' && !reduced
  const thunder = useTimedEffect(live, THUNDER.first, THUNDER.min, THUNDER.max, THUNDER.dur)
  const bats = useTimed(live, 'bats')
  const eyes = useTimed(live, 'eyes')
  const peek = useTimed(live, 'peek')
  const spider = useTimed(live, 'spider')
  const crow = useTimed(live, 'crow')
  const flock = useTimed(live, 'flock')
  const drifter = useTimed(live, 'drifter')
  const witch = useTimed(live, 'witch')
  const mood = useMood(live)
  return (
    <>
      <style>{effectsCss}</style>
      {level === 'on' && (
        <div className="cj-fx" data-testid="fx" data-reduced={reduced} aria-hidden="true">
          <Cobweb side="left" />
          <Cobweb side="right" />
          <Moon mood={mood} crow={crow} witch={witch} />
          <Graveyard />
          <RailEyes />
          <Fog />
          {thunder && <Thunder />}
          {bats && <Bats />}
          {flock && <Flock />}
          {eyes && <Eyes />}
          {spider && <Spider />}
          {drifter && <img className="cj-fx-drifter" src={plainGhost} alt="" height={36} />}
          {peek && <PeekGhosts />}
        </div>
      )}
    </>
  )
}
