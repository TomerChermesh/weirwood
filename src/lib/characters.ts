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
