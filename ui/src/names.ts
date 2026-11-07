// The themed-name table (naming steering). UI code shows a themed name only through ThemedLabel.
export const NAMES = {
  builder: { themed: "Sorcerer's Kitchen", plain: 'Build Crew apps' },
  ingredients: { themed: 'Ingredients', plain: 'App parts' },
  advanced: { themed: 'The Locked Cupboard', plain: 'Advanced, not fully checked' },
  description: { themed: 'Your Incantation', plain: 'Describe your app' },
  starters: { themed: 'The Spellbook', plain: 'Starter ideas' },
  pastBuilds: { themed: 'The Crypt', plain: 'Past builds' },
  docs: { themed: 'The Old Scrolls', plain: 'Docs library' },
  rules: { themed: 'The Pact', plain: 'Rulebook' },
  checker: { themed: 'The Inquisitor', plain: 'Checker' },
  report: { themed: 'The Omen', plain: 'Build report' },
  agent: { themed: 'The Conjurer', plain: 'Build agent' },
  uninstall: { themed: 'Banish', plain: 'Uninstall' },
  removed: { themed: 'Banished', plain: 'Removed' },
} as const

export type NameKey = keyof typeof NAMES

// Stage ids are the backend's plain names; labels are what the UI shows.
export const STAGES = [
  { id: 'plan', themed: 'Divine', plain: 'Plan' },
  { id: 'generate', themed: 'Brew', plain: 'Generate' },
  { id: 'check', themed: 'Taste', plain: 'Check' },
  { id: 'fix', themed: 'Exorcise', plain: 'Fix' },
  { id: 'report', themed: 'Omen', plain: 'Report' },
  { id: 'install', themed: 'Summon', plain: 'Install' },
] as const

export type StageId = (typeof STAGES)[number]['id']
