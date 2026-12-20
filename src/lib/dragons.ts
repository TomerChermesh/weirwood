/** Turns a book description of a dragon's colours ("Gold scales, pink wing membranes") into an illustration palette. */

const TONES: [RegExp, string][] = [
  [/coal black|\bblack\b/i, '#1f1a1a'],
  [/blood red/i, '#8a1612'],
  [/scarlet/i, '#b3241c'],
  [/\bred\b/i, '#9e2a20'],
  [/cobalt/i, '#2a4a9a'],
  [/pale blue/i, '#8fb3d9'],
  [/greenish-blue|blue-green/i, '#2f7f86'],
  [/\bblue\b/i, '#3e5f9c'],
  [/pale green/i, '#9fc8a2'],
  [/\bgreen\b/i, '#2f6b3a'],
  [/bronze/i, '#9a6b35'],
  [/copper/i, '#b06a3a'],
  [/\bgold(en)?\b/i, '#d4a843'],
  [/yellow/i, '#e0c040'],
  [/\bpink\b/i, '#e39aa6'],
  [/violet|purple/i, '#7d5aa6'],
  [/\btan\b/i, '#c4a27a'],
  [/mud|brown/i, '#6e4a2b'],
  [/cream|ivory/i, '#eadfc4'],
  [/pearl/i, '#efe9e1'],
  [/silver-grey|silver grey|grey-white|grey|gray/i, '#a7abad'],
  [/silver/i, '#cfd3d6'],
  [/white/i, '#ece8de'],
]

export const UNKNOWN_DRAGON = '#5a4a3a'

/** All recognised tones in the order they appear in the description. */
export const dragonTones = (colours: string | null): string[] => {
  if (!colours) return []
  // Patterns are ordered most-specific first; a later match that touches an earlier one ("cobalt blue",
  // "pale blue") belongs to the same colour phrase and is skipped.
  const hits: { at: number; end: number; hex: string }[] = []
  for (const [re, hex] of TONES) {
    const m = re.exec(colours)
    if (!m) continue
    const at = m.index
    const end = at + m[0].length
    if (hits.some((h) => h.hex === hex || (at <= h.end + 1 && end >= h.at - 1))) continue
    hits.push({ at, end, hex })
  }
  return hits.sort((a, b) => a.at - b.at).map((h) => h.hex)
}

export interface DragonPalette {
  body: string
  wings: string
  accent: string
  known: boolean
}

/**
 * Body takes the first colour named. Wings take the colour mentioned with "wing", else the second colour, else the body.
 * Accent (eyes, crest, flame) takes the colour mentioned with eyes/crest/horns/flame, else a warm ember.
 */
export const dragonPalette = (colours: string | null): DragonPalette => {
  const tones = dragonTones(colours)
  if (!tones.length) return { body: UNKNOWN_DRAGON, wings: UNKNOWN_DRAGON, accent: '#d2402f', known: false }
  const near = (word: RegExp): string | null => {
    for (const part of (colours ?? '').split(/[,;]| and (?=[a-z]+ (?:scales|wings?|eyes|crest|horns))/i)) {
      if (word.test(part)) return dragonTones(part)[0] ?? null
    }
    return null
  }
  const body = tones[0]
  const wings = near(/wing/i) ?? tones[1] ?? body
  const accent = near(/eyes|crest|horn|flame|claw/i) ?? '#d2402f'
  return { body, wings, accent, known: true }
}

/** The single dominant colour (kept for small marks and lists). */
export const dragonColour = (colours: string | null): string => dragonPalette(colours).body

/** Darken (negative amount) or lighten (positive) a #rrggbb colour by a fraction. */
export const shade = (hex: string, amount: number): string => {
  const n = Number.parseInt(hex.slice(1), 16)
  const ch = (v: number) => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)
  const r = ch((n >> 16) & 255)
  const g = ch((n >> 8) & 255)
  const b = ch(n & 255)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}
