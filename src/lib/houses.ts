import { type Section, alphabetSections, byName, sectionBy } from '@/lib/arrange'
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

export type HouseArrangement = 'featured' | 'az' | 'za' | 'region'

export const HOUSE_ARRANGEMENTS: { value: HouseArrangement; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'az', label: 'A–Z' },
  { value: 'za', label: 'Z–A' },
  { value: 'region', label: 'By region' },
]

/** Lays a filtered list out for display: one flat section, letter sections, or one section per region (in map order). */
export const arrangeHouses = (
  houses: HouseSummary[],
  arrangement: HouseArrangement,
  regions: { id: number; name: string; sort: number }[],
): Section<HouseSummary>[] => {
  if (arrangement === 'az' || arrangement === 'za') return alphabetSections(houses, arrangement === 'az' ? 'asc' : 'desc')
  if (arrangement === 'region') {
    const ordered = [...regions].sort((a, b) => a.sort - b.sort)
    const name = new Map(ordered.map((r) => [String(r.id), r.name]))
    return sectionBy(
      [...houses].sort((a, b) => Number(b.is_great) - Number(a.is_great) || byName()(a, b)),
      (h) => (h.region_id === null ? 'unknown' : String(h.region_id)),
      (key) => name.get(key) ?? 'Region unknown',
      [...ordered.map((r) => String(r.id)), 'unknown'],
    )
  }
  return [{ key: 'all', label: 'All houses', items: houses }]
}
