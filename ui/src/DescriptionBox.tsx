import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Sparkles, WandSparkles, X } from 'lucide-react'
import { ApiError, api } from './api'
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

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
export const OPTIMIZE_SHORTCUT = IS_MAC ? '⌘⇧Enter' : 'Ctrl+Shift+Enter'
export const OPTIMIZE_FAILED = "Couldn't optimize the prompt. Your original text was restored."
// Crew's optimizer answers "changed: false" both when the prompt is already clear and when it
// failed, so the note claims neither (requirement 3.8b2).
export const OPTIMIZE_UNCHANGED = 'No changes came back from Crew’s optimizer. Your text is as you wrote it. Try again, or add more detail.'

// The description box, with the same Optimize prompt button, shortcut and overlay as Crew's chat input.
export function DescriptionBox({ value, onChange, onPlan, disabled, error, children }: Props) {
  const plan = STAGES[0]
  const [optimizing, setOptimizing] = useState(false)
  const [optimizeError, setOptimizeError] = useState<string | null>(null)
  const [optimizeNote, setOptimizeNote] = useState<string | null>(null)
  const run = useRef(0) // a cancelled or stale run is dropped when its answer arrives
  const latest = useRef(value)
  latest.current = value
  const box = useRef<HTMLTextAreaElement>(null)

  useEffect(() => () => { run.current++ }, [])

  async function optimize() {
    const prompt = value.trim()
    if (!prompt || optimizing || disabled) return
    const mine = ++run.current
    setOptimizeError(null)
    setOptimizeNote(null)
    setOptimizing(true)
    try {
      const r = await api.post<{ optimized: string; changed: boolean }>('/optimize', { prompt })
      // Cancelled, or the text changed while it ran: keep what the user has.
      if (mine !== run.current || latest.current.trim() !== prompt) return
      if (r.changed && r.optimized) onChange(r.optimized)
      else setOptimizeNote(OPTIMIZE_UNCHANGED)
    } catch (e) {
      // The backend's message starts with the same sentence and adds the reason.
      if (mine === run.current) setOptimizeError(e instanceof ApiError && e.message.startsWith(OPTIMIZE_FAILED) ? e.message : OPTIMIZE_FAILED)
    } finally {
      if (mine === run.current) {
        setOptimizing(false)
        requestAnimationFrame(() => {
          const t = box.current
          if (t) {
            t.focus()
            t.setSelectionRange(t.value.length, t.value.length)
          }
        })
      }
    }
  }

  function cancel() {
    run.current++
    setOptimizing(false)
    box.current?.focus()
  }

  const label = `Optimize prompt (${OPTIMIZE_SHORTCUT})`
  return (
    <section className="cj-panel cj-stack cj-fixed" aria-labelledby="cj-description">
      <label htmlFor="cj-description-text" id="cj-description">
        <ThemedLabel name="description" as="h2" />
      </label>
      <div className="cj-description-wrap">
        <textarea
          ref={box}
          id="cj-description-text"
          rows={4}
          value={value}
          readOnly={optimizing}
          placeholder="Build me a Kiro Crew app that drafts release notes from my recent commits"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.shiftKey && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              optimize()
            } else if (e.key === 'Escape' && optimizing) {
              e.preventDefault()
              cancel()
            }
          }}
        />
        <button
          type="button"
          className="cj-optimize"
          data-active={optimizing || undefined}
          disabled={!value.trim() || disabled || optimizing}
          aria-busy={optimizing}
          aria-label="Optimize prompt"
          title={label}
          onClick={optimize}
        >
          {optimizing ? <Spinner size={16} /> : <Sparkles size={16} aria-hidden="true" />}
        </button>
        {optimizing && (
          <span className="cj-optimize-overlay" role="status" aria-live="polite">
            <span className="cj-optimize-pill">
              <Spinner size={15} />
              Optimizing prompt…
              <button type="button" className="cj-optimize-cancel" onClick={cancel} aria-label="Cancel optimizing" title="Cancel optimizing">
                <X size={15} aria-hidden="true" />
                <span className="cj-optimize-cancel-label">Cancel</span>
              </button>
            </span>
          </span>
        )}
      </div>
      {children}
      {optimizeNote && !error && !optimizeError && (
        <p role="status" className="cj-note cj-small">
          {optimizeNote}
        </p>
      )}
      {(error || optimizeError) && (
        <p role="alert" className="cj-error">
          {error ?? optimizeError}
        </p>
      )}
      <div className="cj-row" style={{ justifyContent: 'flex-end' }}>
        <button className="cj-primary cj-with-icon" onClick={onPlan} disabled={disabled || optimizing} aria-busy={disabled}>
          {disabled ? <Spinner size={16} /> : <WandSparkles size={16} aria-hidden="true" />}
          <ThemedLabel themed={plan.themed} plain={plan.plain} />
        </button>
      </div>
    </section>
  )
}
