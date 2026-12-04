import type { StageId } from './names'

export type BuildStatus = 'running' | 'waiting_user' | 'passed' | 'failed' | 'cancelled' | 'installed' | 'removed'

export interface BuildEntry {
  id: string
  appName: string | null
  // The name people see (app.json displayName); appName is the id that stays fixed
  displayName?: string | null
  kind: 'new' | 'change'
  status: BuildStatus
  stage: StageId
  createdAt: string
  updatedAt: string
  version?: string | null
  installed?: boolean | null
  // "uninstall" while Conjure waits for the owner to press Uninstall on the app's page
  awaiting?: string | null
}

export interface Contribution {
  ingredient: string
  label: 'build' | 'unchecked' | 'not built'
  summary: string
  reason?: string | null
  docRef?: string | null
}

export interface Plan {
  name: string
  displayName: string
  description: string
  contributions: Contribution[]
  permissions: Array<{ field: string; value: unknown; why: string; advisory: boolean }>
  notBuilt: Array<{ feature: string; reason: string; docRef?: string | null }>
  credentials?: Array<{ name: string; where: string }>
  suggestions?: string[]
  filesToChange?: string[]
  bump?: 'patch' | 'minor' | 'major'
}

export interface Finding {
  rule: string
  severity: 'error' | 'warning'
  path: string
  message: string
}

export interface Build extends BuildEntry {
  description: string
  plan: Plan | null
  planErrors?: string[]
  questions?: Array<{ question: string; recommended: string }>
  fixRound: number
  failure?: string | null
  sourcePath?: string | null
  installed?: boolean
  slotKey: string
  history: Array<{ at: string; stage: string; status: string; note: string }>
  model?: string | null
  // A saved owner hand-off (install steps Crew needs the owner to do). Kept on the build so it
  // survives leaving the page to enable the app.
  handOff?: { verb: 'install' | 'uninstall' } & Record<string, unknown> | null
}

export interface BuildView {
  build: Build
  findings: { round: number; findings: Finding[] } | null
  report: string | null
  pact?: PactRow[] | null
}

export interface PactRow {
  id: string
  result: string
  statement: string
  source: string
  findings: Finding[]
}
