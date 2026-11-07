import type { Spell } from './api'
import { ThemedLabel } from './ThemedLabel'

interface Props {
  spells: Spell[]
  onPick: (spell: Spell) => void
}

// Starter ideas. Picking one fills the form; it never starts a build.
export function StarterIdeas({ spells, onPick }: Props) {
  return (
    <section className="cj-panel cj-stack" aria-labelledby="cj-starters">
      <h2 id="cj-starters">
        <ThemedLabel name="starters" />
      </h2>
      {spells.length === 0 && <p className="cj-muted">No starter ideas found.</p>}
      <ul className="cj-stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {spells.map((s) => (
          <li key={s.id}>
            <button className="cj-secondary" style={{ width: '100%', textAlign: 'left' }} onClick={() => onPick(s)}>
              <strong>{s.name}</strong>
              {s.showcase && <span className="cj-tag" style={{ marginLeft: 8 }}>showcase</span>}
              <br />
              <span className="cj-muted">{s.summary}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
