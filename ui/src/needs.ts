import type { Ingredient } from './api'

// Add every ingredient a selected one needs (for example a file-menu action needs a backend).
// Returns the full list and, for each added id, the reason it was added.
export function withNeeds(selected: string[], all: Ingredient[]): { ids: string[]; added: Record<string, string> } {
  const byId = Object.fromEntries(all.map((i) => [i.id, i]))
  const ids = [...new Set(selected)]
  const added: Record<string, string> = {}
  for (let i = 0; i < ids.length; i++) {
    for (const need of byId[ids[i]]?.needs ?? []) {
      if (!ids.includes(need)) {
        ids.push(need)
        added[need] = `${byId[ids[i]].label} needs a ${byId[need]?.label.toLowerCase() ?? need}`
      }
    }
  }
  return { ids, added }
}
