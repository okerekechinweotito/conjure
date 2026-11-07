import { Fragment } from 'react'
import { ChevronRight, Ghost, LoaderCircle } from 'lucide-react'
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

// The arrow before stage `index`. It spins while the stage on its left is running (work moving
// right), is green once the stage on its right is reached, and grey before that.
export function arrowState(build: Build, index: number): 'reached' | 'working' | 'todo' {
  if (build.status === 'running' && stageState(build, index - 1) === 'current') return 'working'
  return stageState(build, index) === 'todo' ? 'todo' : 'reached'
}

// Host Tailwind's spin plus our own, so it turns even if one of them is missing.
const SPIN = 'cj-spin animate-spin'

export function StageTrack({ build }: { build: Build }) {
  const running = build.status === 'running'
  return (
    <div className="cj-row cj-track" aria-label="Build stages">
      <span className="cj-ghost" data-running={running} aria-hidden="true">
        <Ghost size={22} />
      </span>
      <ol className="cj-stages">
        {STAGES.map((s, i) => {
          const state = stageState(build, i)
          const arrow = i > 0 ? arrowState(build, i) : null
          return (
            <Fragment key={s.id}>
              {arrow && (
                <li className="cj-arrow" data-state={arrow} aria-hidden="true">
                  {arrow === 'working' ? (
                    <span className={SPIN}>
                      <LoaderCircle size={16} />
                    </span>
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </li>
              )}
              <li className="cj-stage cj-with-icon" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
                {i === STAGES.length - 1 && state === 'current' && running && <span className={SPIN} aria-hidden="true"><LoaderCircle size={14} /></span>}
                <ThemedLabel themed={s.themed} plain={s.plain} compact />
              </li>
            </Fragment>
          )
        })}
      </ol>
      {build.stage === 'fix' && <span className="cj-warn">Fix round {build.fixRound} of 3</span>}
    </div>
  )
}
