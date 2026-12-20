/** Maps a dragon's described colours ("Black with red") to a single silhouette tint. */
const SCALE_COLOURS: [RegExp, string][] = [
  [/black/i, '#1f1a1a'],
  [/gold|yellow/i, '#c9a13b'],
  [/bronze|copper/i, '#9a6b35'],
  [/green/i, '#2f6b3a'],
  [/blue/i, '#3e5f9c'],
  [/red|crimson|scarlet/i, '#9e2a20'],
  [/white|cream|pale|silver|grey|gray/i, '#d8d4cb'],
  [/brown/i, '#6e4a2b'],
  [/pink|rose/i, '#c9787f'],
]

export const dragonColour = (colours: string | null): string => {
  for (const [re, hex] of SCALE_COLOURS) if (re.test(colours ?? '')) return hex
  return '#5a4a3a'
}
