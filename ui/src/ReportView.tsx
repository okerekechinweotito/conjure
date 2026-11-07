import { MarkdownRenderer } from '@kirocrew/app-sdk/ui'
import { ThemedLabel } from './ThemedLabel'

// The build report, collapsed so the install card stays in view.
export function ReportView({ report }: { report: string }) {
  return (
    <details className="cj-panel" aria-label="Build report">
      <summary>
        <ThemedLabel name="report" />
      </summary>
      <MarkdownRenderer content={report} />
    </details>
  )
}
