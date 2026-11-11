import { describe, expect, it } from 'vitest'
import { permissionText } from './InstallPanel'

describe('permissionText', () => {
  it('shows permissions in plain words', () => {
    expect(permissionText(['/api/chat', '/api/models'])).toBe('/api/chat, /api/models')
    expect(permissionText([])).toBe('None')
    expect(permissionText(true)).toBe('Yes')
    expect(permissionText(false)).toBe('No')
    expect(permissionText({})).toBe('None')
  })
})
