import { type Section, alphabetSections, byName, sectionBy } from '@/lib/arrange'
import type { CharacterSummary } from '@/types/lore'

export type CharacterScope = 'all' | 'pov' | 'monarchs'

const fold = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')

export interface CharacterFilter {
  scope: CharacterScope
  houseId?: number | null
  query?: string
}

/** POV characters and monarchs first, then alphabetical. */
export const filterCharacters = (
  characters: CharacterSummary[],
  { scope, houseId = null, query = '' }: CharacterFilter,
): CharacterSummary[] => {
  const q = fold(query.trim())
  const list = characters.filter((c) => {
    if (scope === 'pov' && !c.is_pov) return false
    if (scope === 'monarchs' && !c.is_westeros_monarch) return false
    if (houseId !== null && c.house_id !== houseId) return false
    if (q && !fold([c.name, ...c.titles].join(' ')).includes(q)) return false
    return true
  })
  if (scope === 'monarchs' || houseId !== null) {
    return list.sort((a, b) => (a.birth_year ?? Number.MAX_SAFE_INTEGER) - (b.birth_year ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name))
  }
  return list.sort((a, b) => Number(b.is_pov) - Number(a.is_pov) || Number(b.is_westeros_monarch) - Number(a.is_westeros_monarch) || a.name.localeCompare(b.name))
}

export type CharacterArrangement = 'featured' | 'az' | 'za' | 'era' | 'house'

export const CHARACTER_ARRANGEMENTS: { value: CharacterArrangement; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'az', label: 'A–Z' },
  { value: 'za', label: 'Z–A' },
  { value: 'era', label: 'By era' },
  { value: 'house', label: 'By house' },
]

interface EraLike {
  slug: string
  name: string
  start_year: number | null
  end_year: number | null
  sort: number
}

/** The era a person belongs to: the age they were born in, else the one they died in. */
export const eraOf = (c: Pick<CharacterSummary, 'birth_year' | 'death_year'>, eras: EraLike[]): EraLike | null => {
  const year = c.birth_year ?? c.death_year
  if (year === null) return null
  const ordered = [...eras].sort((a, b) => a.sort - b.sort)
  // The latest age that had begun by that year; anything before the first age files under the first.
  const begun = ordered.filter((e) => (e.start_year ?? -Infinity) <= year)
  return begun.at(-1) ?? ordered[0] ?? null
}

export const arrangeCharacters = (
  characters: CharacterSummary[],
  arrangement: CharacterArrangement,
  { eras, houses }: { eras: EraLike[]; houses: { id: number; name: string; is_great: boolean }[] },
): Section<CharacterSummary>[] => {
  if (arrangement === 'az' || arrangement === 'za') return alphabetSections(characters, arrangement === 'az' ? 'asc' : 'desc')
  if (arrangement === 'era') {
    const ordered = [...eras].sort((a, b) => a.sort - b.sort)
    const byBirth = [...characters].sort(
      (a, b) => (a.birth_year ?? a.death_year ?? Number.MAX_SAFE_INTEGER) - (b.birth_year ?? b.death_year ?? Number.MAX_SAFE_INTEGER) || byName()(a, b),
    )
    const label = new Map(ordered.map((e) => [e.slug, e.name]))
    return sectionBy(byBirth, (c) => eraOf(c, ordered)?.slug ?? 'undated', (k) => label.get(k) ?? 'Dates unknown', [...ordered.map((e) => e.slug), 'undated'])
  }
  if (arrangement === 'house') {
    const houseById = new Map(houses.map((h) => [h.id, h]))
    const order = [...houses].sort((a, b) => Number(b.is_great) - Number(a.is_great) || byName()(a, b)).map((h) => String(h.id))
    return sectionBy(
      [...characters].sort(byName()),
      (c) => (c.house_id === null ? 'none' : String(c.house_id)),
      (k) => houseById.get(Number(k))?.name ?? 'No house',
      [...order, 'none'],
    )
  }
  return [{ key: 'all', label: 'All characters', items: characters }]
}
