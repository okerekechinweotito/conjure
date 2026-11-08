import { useState } from 'react'
import { CircleCheck, CircleX, Eye, Pause, TriangleAlert } from 'lucide-react'
import { MarkdownRenderer } from '@kirocrew/app-sdk/ui'
import { NAMES } from './names'
import { ThemedLabel } from './ThemedLabel'
import type { PactRow } from './types'

export const SHOWN = 3
const ORDER: Record<string, number> = { fail: 0, warning: 1, 'not run': 2, 'reviewed by the Conjurer': 3, pass: 4 }

// Drop the markdown Pact table; the list below shows it in a shorter form.
export function withoutPact(md: string): string {
  return md.replace(/## Checks against the Pact[\s\S]*?(?=\n## |$)/, '')
}

function Mark({ result }: { result: string }) {
  if (result === 'pass') return <CircleCheck size={15} className="cj-pass" aria-label="pass" />
  if (result === 'fail') return <CircleX size={15} className="cj-error" aria-label="fail" />
  if (result === 'warning') return <TriangleAlert size={15} className="cj-warn" aria-label="warning" />
  if (result === 'not run') return <Pause size={15} className="cj-muted" aria-label="not run" />
  return <Eye size={15} className="cj-muted" aria-label={result} />
}

function Row({ r }: { r: PactRow }) {
  return (
    <li className="cj-rule">
      <Mark result={r.result} />
      <code>{r.id}</code>
      <span>{r.statement}</span>
      {r.findings.map((f, i) => (
        <span key={i} className={f.severity === 'error' ? 'cj-error cj-small' : 'cj-warn cj-small'}>
          ↳ {f.path}: {f.message}
        </span>
      ))}
    </li>
  )
}

export function PactList({ rows }: { rows: PactRow[] }) {
  const [all, setAll] = useState(false)
  const applies = rows.filter((r) => r.result !== 'not applicable').sort((a, b) => (ORDER[a.result] ?? 5) - (ORDER[b.result] ?? 5))
  const na = rows.filter((r) => r.result === 'not applicable')
  const passed = applies.filter((r) => r.result === 'pass').length
  const shown = all ? applies : applies.slice(0, SHOWN)
  return (
    <section className="cj-stack cj-tight" aria-label="Checks against the Pact">
      <strong>
        Checks against <ThemedLabel name="rules" />: {passed} of {applies.length} passed
      </strong>
      <ul className="cj-rules">
        {shown.map((r) => (
          <Row key={r.id} r={r} />
        ))}
      </ul>
      {applies.length > SHOWN && (
        <button className="cj-link" onClick={() => setAll((v) => !v)}>
          {all ? 'Show less' : `View ${applies.length - SHOWN} more`}
        </button>
      )}
      {na.length > 0 && (
        <details>
          <summary className="cj-muted">Not applicable ({na.length})</summary>
          <ul className="cj-rules">
            {na.map((r) => (
              <Row key={r.id} r={r} />
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}

// Split the report into its intro and its "## " sections, so each gets its own block and gap.
export function sections(md: string): string[] {
  return md
    .split(/\n(?=## )/)
    .map((s) => s.trim())
    .filter(Boolean)
}

const BOX = /^- (\[[ x]\]|n\/a) /

// The publish checklist shows 3 items, then "View N more".
function Checklist({ section }: { section: string }) {
  const [all, setAll] = useState(false)
  const lines = section.split('\n')
  const first = lines.findIndex((l) => BOX.test(l))
  if (first < 0) return <MarkdownRenderer content={section} />
  const items = lines.slice(first).filter((l) => BOX.test(l))
  const head = lines.slice(0, first).join('\n')
  const shown = all ? items : items.slice(0, SHOWN)
  return (
    <div className="cj-stack cj-tight">
      <MarkdownRenderer content={`${head}\n\n${shown.join('\n')}`} />
      {items.length > SHOWN && (
        <button className="cj-link cj-plain-link" onClick={() => setAll((v) => !v)}>
          {all ? 'Show less' : `View ${items.length - SHOWN} more`}
        </button>
      )}
    </div>
  )
}

// The build report, collapsed so the install card stays in view.
export function ReportView({ report, pact }: { report: string; pact?: PactRow[] | null }) {
  const parts = sections(pact ? withoutPact(report) : report)
  return (
    <details className="cj-panel" aria-label={NAMES.report.plain}>
      <summary>
        <ThemedLabel name="report" />
      </summary>
      <div className="cj-report">
        {parts.map((p, i) => (
          <div key={i} className="cj-report-section">
            {p.startsWith('## Publish') ? <Checklist section={p} /> : <MarkdownRenderer content={p} />}
          </div>
        ))}
        {pact && pact.length > 0 && (
          <div className="cj-report-section">
            <PactList rows={pact} />
          </div>
        )}
      </div>
    </details>
  )
}
