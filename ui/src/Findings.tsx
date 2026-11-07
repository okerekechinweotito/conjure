import { ThemedLabel } from './ThemedLabel'
import type { Finding } from './types'

export function Findings({ findings, round }: { findings: Finding[]; round: number }) {
  return (
    <section className="cj-panel cj-stack" aria-label="Check findings">
      <h3>
        <ThemedLabel name="checker" /> <span className="cj-muted">round {round}</span>
      </h3>
      {findings.length === 0 ? (
        <p className="cj-ok">No findings.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Rule</th>
              <th>File</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            {findings.map((f, i) => (
              <tr key={i}>
                <td className={f.severity === 'error' ? 'cj-error' : 'cj-warn'}>{f.rule}</td>
                <td>
                  <code>{f.path}</code>
                </td>
                <td>{f.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
