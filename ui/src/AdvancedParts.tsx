import type { Ingredient } from './api'
import { ThemedLabel } from './ThemedLabel'

interface Props {
  items: Ingredient[]
  selected: string[]
  onToggle: (id: string) => void
}

const SKIPPED: Record<string, string> = {
  'self-managed': 'Conjure checks the files and the registration code, but cannot start your program. Start it yourself and confirm it appears in Apps → Library.',
  'client-install': 'Conjure checks the install command for syntax errors, but cannot run it on your machine. Run the steps yourself.',
  'native-launcher': 'Conjure checks the open command, but cannot build or open native programs. Click Open in Apps → Library yourself.',
}

// Advanced parts Conjure cannot fully check. Closed by default with nothing ticked.
export function AdvancedParts({ items, selected, onToggle }: Props) {
  const picked = items.filter((i) => selected.includes(i.id))
  return (
    <details className="cj-panel">
      <summary>
        <ThemedLabel name="advanced" />
      </summary>
      <div className="cj-stack" role="group" aria-label="Advanced parts">
        {items.map((i) => (
          <label key={i.id} className="cj-row">
            <input type="checkbox" checked={selected.includes(i.id)} onChange={() => onToggle(i.id)} />
            <strong>{i.label}</strong>
            <span className="cj-tag">not fully checked</span>
            <span className="cj-muted">{i.reason}</span>
          </label>
        ))}
      </div>
      {picked.length > 0 && (
        <div role="note" className="cj-warn cj-stack">
          <strong>Checks Conjure will skip, and what you must test yourself:</strong>
          {picked.map((i) => (
            <p key={i.id}>
              {i.label}: {SKIPPED[i.id] ?? i.reason}
            </p>
          ))}
        </div>
      )}
    </details>
  )
}
