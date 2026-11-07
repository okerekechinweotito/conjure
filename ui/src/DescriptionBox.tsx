import { WandSparkles } from 'lucide-react'
import { STAGES } from './names'
import { ThemedLabel } from './ThemedLabel'

interface Props {
  value: string
  onChange: (text: string) => void
  onPlan: () => void
  disabled?: boolean
  error?: string | null
}

export function DescriptionBox({ value, onChange, onPlan, disabled, error }: Props) {
  const plan = STAGES[0]
  return (
    <section className="cj-panel cj-stack" aria-labelledby="cj-description">
      <label htmlFor="cj-description-text" id="cj-description">
        <ThemedLabel name="description" as="h2" />
      </label>
      <textarea
        id="cj-description-text"
        rows={5}
        value={value}
        placeholder="For example: every weekday at 7:00, an agent writes a digest of what ran overnight."
        onChange={(e) => onChange(e.target.value)}
      />
      {error && (
        <p role="alert" className="cj-error">
          {error}
        </p>
      )}
      <div className="cj-row">
        <button className="cj-primary cj-with-icon" onClick={onPlan} disabled={disabled}>
          <WandSparkles size={16} aria-hidden="true" />
          <ThemedLabel themed={plan.themed} plain={plan.plain} />
        </button>
      </div>
    </section>
  )
}
