import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Ghost, Plus } from 'lucide-react'
import { useNavBadge, useTheme } from '@kirocrew/app-sdk'
import { ApiError, api, type DocsStatus, type Ingredient, type Selections, type Spell } from './api'
import { DescriptionBox } from './DescriptionBox'
import { Candles, Effects, EffectsContext, EffectsSwitch, StandingGhosts, useEffectsLevel } from './Effects'
import { Ingredients } from './Ingredients'
import { ModelPicker } from './ModelPicker'
import { withNeeds } from './needs'
import { DEFAULTS as PANE_DEFAULTS, ResizeHandle, usePaneWidths } from './Panes'
import { Spinner } from './Spinner'
import { StarterIdeas } from './StarterIdeas'
import { ThemedLabel } from './ThemedLabel'
import { cssVars, resolveMode } from './tokens'
import type { BuildEntry } from './types'
// Inlined so the single ESM bundle carries its own styles (the host loads only index.mjs).
import themeCss from './theme.css?inline'

const EMPTY: Selections = { ingredients: [], backendRuntime: 'python', os: ['macos', 'linux', 'windows'], lifecycle: 'gateway', letConjureDecide: true }

export interface BuilderSlots {
  // The live build view fills the middle and right panes; the past-builds list fills the left pane.
  renderBuild?: (buildId: string, onDone: () => void) => React.ReactNode
  renderCrypt?: (builds: BuildEntry[], onOpen: (id: string) => void, refresh: () => void, selected: string | null) => React.ReactNode
}

// Short text for the parts summary: "Conjure decides" or the picked part names.
export function partsSummary(sel: Selections, all: Ingredient[]): string {
  if (sel.letConjureDecide || sel.ingredients.length === 0) return 'Conjure decides'
  return sel.ingredients.map((id) => all.find((i) => i.id === id)?.label ?? id).join(', ')
}

const SEEN_KEY = 'conjure.seenPassed'
export const OPEN_KEY = 'conjure.openBuild'

export function readOpen(): string | null {
  try {
    return window.localStorage.getItem(OPEN_KEY)
  } catch {
    return null
  }
}

function writeOpen(id: string | null) {
  try {
    if (id) window.localStorage.setItem(OPEN_KEY, id)
    else window.localStorage.removeItem(OPEN_KEY)
  } catch {
    // storage may be off; the selection lasts for this visit
  }
}

function readSeen(): Record<string, string> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}')
    // A hand-edited or corrupt value ("null", "[]", "5") must not crash the page.
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function writeSeen(v: Record<string, string>) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(v))
  } catch {
    // storage may be off; the badge just stays a little longer
  }
}

// How many builds need the user: waiting on them, or passed and not opened since.
export function needsYou(builds: BuildEntry[], seen: Record<string, string>): number {
  return builds.filter((b) => b.status === 'waiting_user' || (b.status === 'passed' && seen[b.id] !== b.updatedAt)).length
}

// Size the page to the space left under the host header, so only the panes scroll, never the page.
function useFitHeight() {
  const ref = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof window === 'undefined') return
    const fit = () => {
      if (window.innerWidth <= 900) { el.style.height = ''; return }
      el.style.height = `${Math.max(520, window.innerHeight - el.getBoundingClientRect().top)}px`
    }
    fit()
    window.addEventListener('resize', fit)
    // Also refit when the host's own layout moves (a banner above the page, the header changing height).
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null
    ro?.observe(document.body)
    return () => {
      window.removeEventListener('resize', fit)
      ro?.disconnect()
    }
  }, [])
  return ref
}

export function BuilderPage({ renderBuild, renderCrypt }: BuilderSlots) {
  const mode = resolveMode(useTheme()?.mode)
  const fitRef = useFitHeight()
  const panes = usePaneWidths()
  const setBadge = useNavBadge?.()
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [spells, setSpells] = useState<Spell[]>([])
  const [spellId, setSpellId] = useState<string | null>(null)
  const [docs, setDocs] = useState<DocsStatus | null>(null)
  const [builds, setBuilds] = useState<BuildEntry[]>([])
  const [selections, setSelections] = useState<Selections>(EMPTY)
  const [added, setAdded] = useState<Record<string, string>>({})
  const [description, setDescription] = useState('')
  const [current, setCurrent] = useState<string | null>(null)
  // Read before the save effect below runs, which writes the empty start value.
  const savedOpen = useRef<string | null>(readOpen())
  const restored = useRef(false)
  const [editParts, setEditParts] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [starting, setStarting] = useState(false)
  const [fxLevel, setFxLevel] = useEffectsLevel()

  // Sidebar badge: builds waiting for you. A plan or questions always count; a passed app counts
  // only until you open it once, so declining to install does not leave the badge on forever.
  const [seen, setSeen] = useState<Record<string, string>>(() => readSeen())
  useEffect(() => {
    const b = builds.find((x) => x.id === current)
    if (b && b.status === 'passed' && seen[b.id] !== b.updatedAt) {
      const next = { ...seen, [b.id]: b.updatedAt }
      setSeen(next)
      writeSeen(next)
    }
  }, [current, builds, seen])
  const attention = needsYou(builds, seen)
  useEffect(() => {
    try {
      setBadge?.(attention)
    } catch {
      // an older host without badges
    }
  }, [attention, setBadge])

  const refreshBuilds = useCallback(async () => {
    const r = await api.get<{ builds: BuildEntry[] }>('/builds')
    // Banished builds leave the Crypt (requirement 17.7); their records stay on disk.
    const list = (r.builds ?? []).filter((b) => b.status !== 'removed')
    setBuilds(list)
    // The open build was deleted: go back to New app instead of showing a load error.
    setCurrent((c) => (c && !list.some((b) => b.id === c) ? null : c))
    return list
  }, [])

  useEffect(() => {
    api.get<{ ingredients: Ingredient[] }>('/ingredients').then((r) => setIngredients(r.ingredients ?? [])).catch(() => setError('Could not load the app parts.'))
    api.get<{ spells: Spell[] }>('/spells').then((r) => setSpells(r.spells ?? [])).catch(() => undefined)
    api.get<DocsStatus>('/docs/status').then(setDocs).catch(() => undefined)
    // On first load, reopen the build you had open last time; else one that is still going.
    refreshBuilds()
      .then((list) => {
        const last = savedOpen.current
        const keep = last && list.some((b) => b.id === last) ? last : null
        const live = list.find((b) => b.status === 'running' || b.status === 'waiting_user')
        const pickId = keep ?? live?.id ?? null
        if (pickId) setCurrent((c) => c ?? pickId)
        restored.current = true
        writeOpen(pickId)
      })
      .catch(() => setError('Could not load your past builds. Reload the page to try again.'))
      .finally(() => { restored.current = true })
  }, [refreshBuilds])

  // While a Banish waits for the owner's Uninstall, the backend watches for it; refresh the
  // Crypt every few seconds so the card turns to Removed on its own (requirement 17.3c).
  const waiting = builds.some((b) => b.awaiting === 'uninstall')
  useEffect(() => {
    if (!waiting) return
    const t = setInterval(() => { refreshBuilds().catch(() => undefined) }, 3000)
    return () => clearInterval(t)
  }, [waiting, refreshBuilds])

  // Remember the open build, so leaving Conjure and coming back keeps it selected.
  useEffect(() => {
    if (restored.current) writeOpen(current)
  }, [current])

  // Undo a picked spell: empty box, Conjure picks the parts again.
  function unpick() {
    setDescription('')
    setSelections(EMPTY)
    setAdded({})
    setSpellId(null)
  }

  // Emptying the box unpicks the spell but keeps the parts (including any you ticked by hand).
  // Clicking the picked spell chip again is the full undo.
  function describe(text: string) {
    setDescription(text)
    if (spellId && !text.trim()) setSpellId(null)
  }

  function pick(spell: Spell) {
    if (spell.id === spellId) {
      unpick()
      return
    }
    const res = withNeeds(spell.ingredients, ingredients)
    setDescription(spell.description)
    setSelections({ ...EMPTY, letConjureDecide: false, ingredients: res.ids, backendRuntime: spell.options.backendRuntime ?? 'python' })
    setAdded(res.added)
    setSpellId(spell.id)
    setError(null)
  }

  async function plan() {
    setError(null)
    setStarting(true)
    try {
      const r = await api.post<{ build: BuildEntry }>('/builds', { description, selections, spellId })
      setCurrent(r.build.id)
      setEditParts(false)
      // The next new app starts with "Let Conjure decide" again, not this build's parts.
      setSelections(EMPTY)
      setAdded({})
      setSpellId(null)
      // The build has started; a failed list refresh must not read as "could not start".
      refreshBuilds().catch(() => undefined)
    } catch (e) {
      if (e instanceof ApiError && e.code === 'busy') {
        const running = e.body.running as { appName?: string; id?: string } | undefined
        setError(`The cauldron is busy with ${running?.appName || running?.id || 'another build'}. Wait for it, or cancel it first.`)
      } else {
        setError(e instanceof Error ? e.message : 'Could not start the build.')
      }
    } finally {
      setStarting(false)
    }
  }

  async function syncDocs() {
    setSyncing(true)
    try {
      await api.post('/docs/sync')
      setDocs(await api.get<DocsStatus>('/docs/status'))
    } catch (e) {
      setError(e instanceof Error ? `Could not sync the docs: ${e.message}` : 'Could not sync the docs.')
    } finally {
      setSyncing(false)
    }
  }

  const composer = (
    <div className="cj-main cj-stack" aria-label="New app">
      <DescriptionBox value={description} onChange={describe} onPlan={plan} disabled={starting} error={error}>
        <div className="cj-row cj-small">
          <span>
            <ThemedLabel name="ingredients" />: <strong>{partsSummary(selections, ingredients)}</strong>
          </span>
          <button className="cj-link cj-plain-link" aria-expanded={editParts} onClick={() => setEditParts((v) => !v)}>
            {editParts ? 'Hide parts' : 'Edit parts'}
          </button>
        </div>
        <StarterIdeas spells={spells} onPick={pick} picked={spellId} />
      </DescriptionBox>
      {editParts && (
        <Ingredients
          all={ingredients}
          value={selections}
          added={added}
          onChange={(next, a) => {
            setSelections(next)
            setAdded(a)
          }}
        />
      )}
    </div>
  )

  return (
    <EffectsContext.Provider value={fxLevel}>
    <div ref={fitRef} className="conjure" data-mode={mode} style={cssVars(mode) as React.CSSProperties}>
      <style>{themeCss}</style>
      <Effects level={fxLevel} />
      <header className="cj-row cj-header">
        <div className="cj-header-start">
        <h1>
          <span className="cj-ghost" data-running={builds.some((b) => b.status === 'running')} aria-hidden="true">
            <Ghost size={22} />
          </span>{' '}
          <ThemedLabel name="builder" />
          <Candles level={fxLevel} />
        </h1>
        <EffectsSwitch level={fxLevel} onChange={setFxLevel} />
        </div>
        <div className="cj-header-end">
        <StandingGhosts place="header" />
        {docs?.stale && (
          <div role="status" className="cj-row cj-warn cj-small">
            <span>
              <ThemedLabel name="docs" /> are over {docs.staleDays} days old.
            </span>
            <button className="cj-secondary cj-with-icon" onClick={syncDocs} disabled={syncing} aria-busy={syncing}>
              {syncing && <Spinner />}
              {syncing ? 'Syncing…' : 'Sync docs'}
            </button>
          </div>
        )}
        </div>
      </header>
      <div
        ref={panes.shell}
        className="cj-shell"
        style={{ '--cj-rail': `${panes.fit.rail}px`, '--cj-chat': `${panes.fit.chat}px` } as React.CSSProperties}
      >
        <ResizeHandle
          side="rail"
          value={panes.fit.rail}
          onChange={(v, persist) => panes.set({ ...panes.fit, rail: v }, persist)}
          onReset={() => panes.set({ ...panes.fit, rail: PANE_DEFAULTS.rail })}
        />
        <ResizeHandle
          side="chat"
          value={panes.fit.chat}
          onChange={(v, persist) => panes.set({ ...panes.fit, chat: v }, persist)}
          onReset={() => panes.set({ ...panes.fit, chat: PANE_DEFAULTS.chat })}
        />
        <aside className="cj-rail cj-stack" aria-label="Builds">
          <button className="cj-primary cj-with-icon" onClick={() => { setCurrent(null); setError(null) }} aria-pressed={current === null}>
            <Plus size={16} aria-hidden="true" /> New app
          </button>
          {renderCrypt?.(builds, setCurrent, () => { refreshBuilds().catch(() => undefined) }, current)}
        </aside>
        {current && renderBuild ? (
          renderBuild(current, () => { refreshBuilds().catch(() => undefined) })
        ) : (
          <>
            {composer}
            <section className="cj-chat cj-panel" aria-label="Chat with the build agent">
              <strong>Conversation</strong>
              <p className="cj-muted">
                <ThemedLabel name="agent" /> talks to you here once you start a plan.
              </p>
              <div style={{ marginTop: 'auto' }}>
                <ModelPicker />
              </div>
            </section>
          </>
        )}
      </div>
      <StandingGhosts place="bottom" />
    </div>
    </EffectsContext.Provider>
  )
}
