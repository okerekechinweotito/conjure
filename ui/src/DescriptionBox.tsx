import type { ReactNode } from 'react'
import { WandSparkles } from 'lucide-react'
import { STAGES } from './names'
import { Spinner } from './Spinner'
import { ThemedLabel } from './ThemedLabel'

interface Props {
  value: string
  onChange: (text: string) => void
  onPlan: () => void
  disabled?: boolean
  error?: string | null
  // Shown between the text box and the Plan button: the parts summary and the starter chips.
  children?: ReactNode
}

export function DescriptionBox({ value, onChange, onPlan, disabled, error, children }: Props) {
  const plan = STAGES[0]
  return (
    <section className="cj-panel cj-stack cj-fixed" aria-labelledby="cj-description">
      <label htmlFor="cj-description-text" id="cj-description">
        <ThemedLabel name="description" as="h2" />
      </label>
      <textarea
        id="cj-description-text"
        rows={4}
        value={value}
        placeholder="Build me a Kiro Crew app that drafts release notes from my recent commits"
        onChange={(e) => onChange(e.target.value)}
      />
      {children}
      {error && (
        <p role="alert" className="cj-error">
          {error}
        </p>
      )}
      <div className="cj-row" style={{ justifyContent: 'flex-end' }}>
        <button className="cj-primary cj-with-icon" onClick={onPlan} disabled={disabled} aria-busy={disabled}>
          {disabled ? <Spinner size={16} /> : <WandSparkles size={16} aria-hidden="true" />}
          <ThemedLabel themed={plan.themed} plain={plan.plain} />
        </button>
      </div>
    </section>
  )
}
