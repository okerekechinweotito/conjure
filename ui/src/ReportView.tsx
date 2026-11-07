import { MarkdownRenderer } from '@kirocrew/app-sdk/ui'
import { ThemedLabel } from './ThemedLabel'

export function ReportView({ report }: { report: string }) {
  return (
    <section className="cj-panel cj-stack" aria-label="Build report">
      <h3>
        <ThemedLabel name="report" />
      </h3>
      <MarkdownRenderer content={report} />
    </section>
  )
}
