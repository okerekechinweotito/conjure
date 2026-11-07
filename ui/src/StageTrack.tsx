import { Ghost } from 'lucide-react'
import { STAGES } from './names'
import { ThemedLabel } from './ThemedLabel'
import type { Build } from './types'

export function stageState(build: Build, index: number): 'done' | 'current' | 'failed' | 'todo' {
  const at = STAGES.findIndex((s) => s.id === build.stage)
  if (index < at) return 'done'
  if (index > at) return 'todo'
  if (build.status === 'failed' || build.status === 'cancelled') return 'failed'
  if (build.status === 'installed' || (build.status === 'passed' && build.stage === 'report')) return 'done'
  return 'current'
}

export function StageTrack({ build }: { build: Build }) {
  const running = build.status === 'running'
  return (
    <div className="cj-row" aria-label="Build stages">
      <span className="cj-ghost" data-running={running} aria-hidden="true">
        <Ghost size={22} />
      </span>
      <ol className="cj-stages">
        {STAGES.map((s, i) => (
          <li key={s.id} className="cj-stage" data-state={stageState(build, i)} aria-current={stageState(build, i) === 'current' ? 'step' : undefined}>
            <ThemedLabel themed={s.themed} plain={s.plain} />
          </li>
        ))}
      </ol>
      {build.stage === 'fix' && <span className="cj-warn">Fix round {build.fixRound} of 3</span>}
    </div>
  )
}
