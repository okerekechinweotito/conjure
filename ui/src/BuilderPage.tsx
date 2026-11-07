import { useCallback, useEffect, useState } from 'react'
import { Ghost } from 'lucide-react'
import { useTheme } from '@kirocrew/app-sdk'
import { ApiError, api, type DocsStatus, type Ingredient, type Selections, type Spell } from './api'
import { DescriptionBox } from './DescriptionBox'
import { Ingredients } from './Ingredients'
import { withNeeds } from './needs'
import { StarterIdeas } from './StarterIdeas'
import { ThemedLabel } from './ThemedLabel'
import { cssVars, resolveMode } from './tokens'
import type { BuildEntry } from './types'
// Inlined so the single ESM bundle carries its own styles (the host loads only index.mjs).
import themeCss from './theme.css?inline'

const EMPTY: Selections = { ingredients: [], backendRuntime: 'python', os: ['macos', 'linux'], lifecycle: 'gateway', letConjureDecide: false }

export interface BuilderSlots {
  // The live build view and the past-builds list plug in here (they own their own polling).
  renderBuild?: (buildId: string, onDone: () => void) => React.ReactNode
  renderCrypt?: (builds: BuildEntry[], onOpen: (id: string) => void, refresh: () => void) => React.ReactNode
}

export function BuilderPage({ renderBuild, renderCrypt }: BuilderSlots) {
  const mode = resolveMode(useTheme()?.mode)
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [spells, setSpells] = useState<Spell[]>([])
  const [docs, setDocs] = useState<DocsStatus | null>(null)
  const [builds, setBuilds] = useState<BuildEntry[]>([])
  const [selections, setSelections] = useState<Selections>(EMPTY)
  const [added, setAdded] = useState<Record<string, string>>({})
  const [description, setDescription] = useState('')
  const [spellId, setSpellId] = useState<string | null>(null)
  const [current, setCurrent] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [starting, setStarting] = useState(false)

  const refreshBuilds = useCallback(async () => {
    const r = await api.get<{ builds: BuildEntry[] }>('/builds')
    const list = r.builds ?? []
    setBuilds(list)
    const live = list.find((b) => b.status === 'running' || b.status === 'waiting_user')
    setCurrent((c) => c ?? live?.id ?? null)
  }, [])

  useEffect(() => {
    api.get<{ ingredients: Ingredient[] }>('/ingredients').then((r) => setIngredients(r.ingredients ?? [])).catch(() => setError('Could not load the app parts.'))
    api.get<{ spells: Spell[] }>('/spells').then((r) => setSpells(r.spells ?? [])).catch(() => undefined)
    api.get<DocsStatus>('/docs/status').then(setDocs).catch(() => undefined)
    refreshBuilds().catch(() => undefined)
  }, [refreshBuilds])

  function pick(spell: Spell) {
    const res = withNeeds(spell.ingredients, ingredients)
    setDescription(spell.description)
    setSelections({
      ...EMPTY,
      ingredients: res.ids,
      backendRuntime: spell.options.backendRuntime ?? 'python',
      os: spell.options.os ?? EMPTY.os,
    })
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
      await refreshBuilds()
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
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="conjure" data-mode={mode} style={cssVars(mode) as React.CSSProperties}>
      <style>{themeCss}</style>
      <header className="cj-row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>
          <span className="cj-ghost" data-running={builds.some((b) => b.status === 'running')} aria-hidden="true">
            <Ghost size={26} />
          </span>{' '}
          <ThemedLabel name="builder" />
        </h1>
        {docs?.stale && (
          <div role="status" className="cj-row cj-warn">
            <span>
              <ThemedLabel name="docs" /> are over {docs.staleDays} days old.
            </span>
            <button className="cj-secondary" onClick={syncDocs} disabled={syncing}>
              {syncing ? 'Syncing…' : 'Sync docs'}
            </button>
          </div>
        )}
      </header>
      <div className="cj-grid">
        <StarterIdeas spells={spells} onPick={pick} />
        <div className="cj-stack">
          <Ingredients
            all={ingredients}
            value={selections}
            added={added}
            onChange={(next, a) => {
              setSelections(next)
              setAdded(a)
            }}
          />
          <DescriptionBox value={description} onChange={setDescription} onPlan={plan} disabled={starting} error={error} />
        </div>
      </div>
      {current && renderBuild && <div style={{ marginTop: 16 }}>{renderBuild(current, () => refreshBuilds())}</div>}
      {renderCrypt && <div style={{ marginTop: 16 }}>{renderCrypt(builds, setCurrent, () => refreshBuilds())}</div>}
    </div>
  )
}
