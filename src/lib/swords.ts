/**
 * How each blade is drawn, from what the books say about it. Anything the books leave undescribed takes the colours
 * of the sword's house rather than an invented detail. These are original drawings, not the TV props.
 */

export type BladeFinish = 'valyrian' | 'red-black' | 'milk' | 'steel' | 'flame'
export type Pommel = 'round' | 'wolf' | 'lion' | 'star' | 'disc'

export interface SwordDesign {
  /** Blade length relative to a longsword (1 = longsword). */
  length: number
  /** Blade width relative to a longsword. */
  width: number
  finish: BladeFinish
  guard: string
  grip: string
  pommel: Pommel
  pommelColour: string
  gem?: string
}

const GOLD = '#c9a13b'
const STEEL = '#9aa0a6'
const LEATHER = '#4a2f1a'

const DEFAULT_VALYRIAN: SwordDesign = { length: 1, width: 1, finish: 'valyrian', guard: STEEL, grip: LEATHER, pommel: 'round', pommelColour: STEEL }

export const SWORD_DESIGNS: Record<string, SwordDesign> = {
  // "as wide across as a man's hand", taller than a boy: a true greatsword of smoky Valyrian steel.
  ice: { length: 1.25, width: 1.35, finish: 'valyrian', guard: '#8d9195', grip: '#3a3330', pommel: 'round', pommelColour: '#8d9195' },
  // Both swords forged from Ice show ripples of blood red and night black; given in Lannister gold and crimson.
  oathkeeper: { length: 1.05, width: 1, finish: 'red-black', guard: GOLD, grip: '#7a1c1c', pommel: 'lion', pommelColour: GOLD, gem: '#b3241c' },
  'widows-wail': { length: 1.05, width: 1, finish: 'red-black', guard: GOLD, grip: '#7a1c1c', pommel: 'lion', pommelColour: GOLD, gem: '#b3241c' },
  // Hand-and-a-half; the new pommel is a wolf's head in pale stone with garnet eyes.
  longclaw: { length: 1.05, width: 1, finish: 'valyrian', guard: '#6f6a64', grip: '#2f2a26', pommel: 'wolf', pommelColour: '#e6e1d8', gem: '#8a1c2a' },
  // The Conqueror's sword, in Targaryen black and red.
  blackfyre: { length: 1.05, width: 1.05, finish: 'valyrian', guard: '#1d1a18', grip: '#1d1a18', pommel: 'round', pommelColour: '#1d1a18', gem: '#b3241c' },
  // "A lady's blade": slender and light.
  'dark-sister': { length: 0.95, width: 0.75, finish: 'valyrian', guard: '#2a2626', grip: '#1d1a18', pommel: 'disc', pommelColour: '#5a5450', gem: '#7d1d1a' },
  // Forged from a fallen star: pale as milkglass.
  dawn: { length: 1.15, width: 1.1, finish: 'milk', guard: '#e8e4dc', grip: '#d9d3c7', pommel: 'star', pommelColour: '#f4f1ea' },
  // A castle-forged smallsword, slim and short.
  needle: { length: 0.72, width: 0.45, finish: 'steel', guard: STEEL, grip: '#5a4636', pommel: 'disc', pommelColour: STEEL },
  // House colours where the books give no detail.
  heartsbane: { length: 1.25, width: 1.3, finish: 'valyrian', guard: '#2f6b3a', grip: '#2f6b3a', pommel: 'round', pommelColour: '#a3241d' },
  lamentation: { ...DEFAULT_VALYRIAN, guard: '#9a6b35', pommelColour: '#9a6b35' },
  'lady-forlorn': { ...DEFAULT_VALYRIAN, guard: '#1d1a18', grip: '#1d1a18', pommelColour: '#1d1a18', gem: '#a3241d' },
  nightfall: { ...DEFAULT_VALYRIAN, guard: '#2a2626', pommelColour: '#c9ccce' },
  'red-rain': { ...DEFAULT_VALYRIAN, guard: '#a3241d', pommelColour: '#a3241d' },
  brightroar: { length: 1.25, width: 1.3, finish: 'valyrian', guard: GOLD, grip: '#8f1d22', pommel: 'lion', pommelColour: GOLD, gem: '#8f1d22' },
  'orphan-maker': { ...DEFAULT_VALYRIAN, guard: '#c96a22', pommelColour: '#c96a22' },
  // The legendary burning sword.
  lightbringer: { length: 1.1, width: 1.1, finish: 'flame', guard: GOLD, grip: '#3a2414', pommel: 'round', pommelColour: GOLD, gem: '#e05a1e' },
}

export const swordDesign = (slug: string | undefined, valyrian: boolean): SwordDesign =>
  (slug ? SWORD_DESIGNS[slug] : undefined) ?? (valyrian ? DEFAULT_VALYRIAN : { ...DEFAULT_VALYRIAN, finish: 'steel' })
