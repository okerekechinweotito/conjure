import type { Spell } from './api'
import { ThemedLabel } from './ThemedLabel'

interface Props {
  spells: Spell[]
  onPick: (spell: Spell) => void
  picked?: string | null
}

// Starter ideas as one-line chips. Picking one fills the form; it never starts a build.
export function StarterIdeas({ spells, onPick, picked }: Props) {
  if (spells.length === 0) return null
  return (
    <div className="cj-stack cj-tight" aria-labelledby="cj-starters">
      <span id="cj-starters" className="cj-small">
        <ThemedLabel name="starters" />
      </span>
      <ul className="cj-chips">
        {spells.map((s) => (
          <li key={s.id}>
            <button
              className="cj-chip"
              title={picked === s.id ? 'Click again to clear' : s.summary}
              aria-pressed={picked === s.id}
              onClick={() => onPick(s)}
            >
              {s.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
