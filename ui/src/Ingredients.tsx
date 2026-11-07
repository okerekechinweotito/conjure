import type { Ingredient, Selections } from './api'
import { AdvancedParts } from './AdvancedParts'
import { withNeeds } from './needs'
import { ThemedLabel } from './ThemedLabel'

interface Props {
  all: Ingredient[]
  value: Selections
  onChange: (next: Selections, added: Record<string, string>) => void
  added: Record<string, string>
}

const OS = ['macos', 'linux', 'windows']

export function Ingredients({ all, value, onChange, added }: Props) {
  const full = all.filter((i) => i.level === 'full')
  const unchecked = all.filter((i) => i.level === 'unchecked')

  function toggle(id: string) {
    const picked = value.ingredients.includes(id) ? value.ingredients.filter((x) => x !== id) : [...value.ingredients, id]
    const res = withNeeds(picked, all)
    onChange({ ...value, ingredients: res.ids, letConjureDecide: false }, res.added)
  }

  return (
    <section className="cj-panel cj-stack" aria-labelledby="cj-ingredients">
      <h2 id="cj-ingredients">
        <ThemedLabel name="ingredients" />
      </h2>
      <label className="cj-row">
        <input
          type="checkbox"
          checked={value.letConjureDecide}
          onChange={(e) => onChange({ ...value, letConjureDecide: e.target.checked, ingredients: e.target.checked ? [] : value.ingredients }, {})}
        />
        Let Conjure decide which parts the app needs
      </label>
      <div className="cj-stack" role="group" aria-label="App parts">
        {full.map((i) => (
          <label key={i.id} className="cj-row">
            <input type="checkbox" checked={value.ingredients.includes(i.id)} onChange={() => toggle(i.id)} />
            <strong>{i.label}</strong>
            <span className="cj-muted">{i.explain}</span>
            {added[i.id] && <span className="cj-ok">Added: {added[i.id]}</span>}
          </label>
        ))}
      </div>
      <AdvancedParts items={unchecked} selected={value.ingredients} onToggle={toggle} />
      <fieldset className="cj-stack">
        <legend>Options</legend>
        <div className="cj-row" role="radiogroup" aria-label="Backend runtime">
          Backend runtime:
          {(['python', 'node'] as const).map((r) => (
            <label key={r} className="cj-row">
              <input type="radio" name="cj-runtime" checked={value.backendRuntime === r} onChange={() => onChange({ ...value, backendRuntime: r }, added)} />
              {r === 'python' ? 'Python' : 'Node'}
            </label>
          ))}
        </div>
        <div className="cj-row" role="group" aria-label="Supported systems">
          Runs on:
          {OS.map((o) => (
            <label key={o} className="cj-row">
              <input
                type="checkbox"
                checked={value.os.includes(o)}
                onChange={() => onChange({ ...value, os: value.os.includes(o) ? value.os.filter((x) => x !== o) : [...value.os, o] }, added)}
              />
              {o === 'macos' ? 'macOS' : o[0].toUpperCase() + o.slice(1)}
            </label>
          ))}
        </div>
        <div className="cj-row" role="radiogroup" aria-label="Lifecycle">
          Managed by:
          {(['gateway', 'app'] as const).map((l) => (
            <label key={l} className="cj-row">
              <input type="radio" name="cj-lifecycle" checked={value.lifecycle === l} onChange={() => onChange({ ...value, lifecycle: l }, added)} />
              {l === 'gateway' ? 'Crew (recommended)' : 'The app itself'}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  )
}
