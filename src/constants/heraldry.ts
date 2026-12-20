/** Heraldic tinctures as they read on parchment. Used for houses whose colours we know only by name. */
export const TINCTURES: Record<string, string> = {
  black: '#1d1a18',
  sable: '#1d1a18',
  white: '#ece8de',
  argent: '#d9dbdc',
  silver: '#c9ccce',
  grey: '#8d8f8e',
  gray: '#8d8f8e',
  gold: '#c9a13b',
  or: '#c9a13b',
  yellow: '#d9b33c',
  red: '#a3241d',
  gules: '#a3241d',
  crimson: '#8f1d22',
  scarlet: '#b52a1e',
  blue: '#2c4f86',
  azure: '#2c4f86',
  green: '#2f6b3a',
  vert: '#2f6b3a',
  purple: '#5d3473',
  purpure: '#5d3473',
  orange: '#c96a22',
  brown: '#6e4a2b',
  pink: '#d48a9a',
  bronze: '#9a6b35',
  copper: '#a65c32',
  'sea green': '#3f8c7c',
}

export const DEFAULT_FIELD = '#5a4a3a'
export const DEFAULT_CHARGE = '#ece8de'

/** Relative luminance check so placeholder initials stay readable on any field colour. */
export const readableOn = (hex: string): 'light' | 'dark' => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return 'light'
  const n = Number.parseInt(m[1], 16)
  const channel = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const lum = 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
  return lum > 0.45 ? 'dark' : 'light'
}
