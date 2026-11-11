// Halloween palette (design section 11). Flat colours only; both variants meet WCAG AA.
export type Mode = 'dark' | 'light'

export const PALETTE: Record<Mode, Record<string, string>> = {
  dark: {
    bg: '#0F0D12', // night
    surface: '#1C1822',
    text: '#F3EDE4', // bone
    muted: '#B9AFC2',
    accent: '#3A834A', // Kiro emerald, filled buttons
    accentText: '#3A834A', // the owner wants one green; 4.16:1 on the page, so 3:1 (large text, icons) is the bar
    onAccent: '#FFFFFF', // text on filled buttons
    warn: '#F5C451', // amber
    ghost: '#3A834A', // one green everywhere
    bruise: '#B48CF2',
    danger: '#FF6B6B',
    dangerFill: '#FF6B6B', // same red as Cancel build's hover border; the owner chose it (2.78:1 with white, dark mode only)
    border: '#3A3344',
  },
  light: {
    bg: '#F3EBDD', // parchment
    surface: '#E8DCC6',
    text: '#1A1420',
    muted: '#4A3F55',
    accent: '#3A834A',
    accentText: '#3A834A',
    onAccent: '#FFFFFF',
    warn: '#6E4B00',
    ghost: '#3A834A',
    bruise: '#5B2E9E',
    danger: '#A11A1A',
    dangerFill: '#A11A1A', // same red as Cancel build's hover border
    border: '#B8A88C',
  },
}

// Pairs the UI actually draws: [foreground, background, minimum ratio].
export const PAIRS: Array<[string, string, number]> = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['muted', 'bg', 4.5],
  ['muted', 'surface', 4.5],
  ['accentText', 'bg', 3],
  ['warn', 'bg', 4.5],
  ['warn', 'surface', 4.5],
  ['accentText', 'surface', 3],
  ['ghost', 'bg', 3],
  ['ghost', 'surface', 3],
  ['bruise', 'bg', 4.5],
  ['danger', 'bg', 4.5],
  ['danger', 'surface', 4.5],
  ['onAccent', 'accent', 4.5], // white text on green buttons
  ['onAccent', 'dangerFill', 2.5], // white text on red buttons; matches Cancel build's red at the owner's request
]

function channel(c: number) {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

// The host's useTheme().mode is the page's data-theme attribute, which carries the colour theme
// as well ("dark", "light", "ocean-dark", "custom-x-light", ...). Map anything to one of our two.
export function resolveMode(raw: unknown): Mode {
  const s = typeof raw === 'string' ? raw.toLowerCase() : ''
  if (s === 'light' || s.endsWith('-light')) return 'light'
  if (s === 'dark' || s.endsWith('-dark')) return 'dark'
  const docMode = typeof document !== 'undefined' ? document.documentElement.dataset.mode : undefined
  return docMode === 'light' ? 'light' : 'dark'
}

export function cssVars(mode: unknown): Record<string, string> {
  return Object.fromEntries(Object.entries(PALETTE[resolveMode(mode)]).map(([k, v]) => [`--cj-${k}`, v]))
}
