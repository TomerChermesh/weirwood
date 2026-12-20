import type { HouseSummary } from '@/types/lore'

export type HouseScope = 'all' | 'great' | 'extinct'

const fold = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export interface HouseFilter {
  scope: HouseScope
  regionId?: number | null
  query?: string
}

/** Great houses first, then alphabetical — the order a herald would read them out. */
export const filterHouses = (houses: HouseSummary[], { scope, regionId = null, query = '' }: HouseFilter): HouseSummary[] => {
  const q = fold(query.trim())
  return houses
    .filter((h) => {
      if (scope === 'great' && !h.is_great) return false
      if (scope === 'extinct' && !h.is_extinct) return false
      if (regionId !== null && h.region_id !== regionId) return false
      if (q && !fold([h.name, h.words ?? '', h.sigil ?? '', h.seat ?? ''].join(' ')).includes(q)) return false
      return true
    })
    .sort((a, b) => Number(b.is_great) - Number(a.is_great) || a.name.localeCompare(b.name))
}
