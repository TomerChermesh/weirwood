import type { HouseSummary } from '@/types/lore'
import { filterHouses } from './houses'

const house = (over: Partial<HouseSummary>): HouseSummary => ({
  id: 1,
  slug: 'x',
  name: 'House X',
  words: null,
  sigil: null,
  colors: [],
  seat: null,
  region_id: null,
  is_great: false,
  is_royal: false,
  is_extinct: false,
  sigil_image_url: null,
  overlord_house_id: null,
  ...over,
})

const houses = [
  house({ id: 1, name: 'House Umber', region_id: 1, words: 'Never Yield' }),
  house({ id: 2, name: 'House Stark', region_id: 1, is_great: true, words: 'Winter Is Coming', sigil: 'A grey direwolf' }),
  house({ id: 3, name: 'House Hoare', region_id: 2, is_extinct: true }),
  house({ id: 4, name: 'House Arryn', region_id: 3, is_great: true }),
]

describe('filterHouses', () => {
  it('orders great houses first, then by name', () => {
    expect(filterHouses(houses, { scope: 'all' }).map((h) => h.id)).toEqual([4, 2, 3, 1])
  })

  it('filters by scope and region', () => {
    expect(filterHouses(houses, { scope: 'great' }).map((h) => h.id)).toEqual([4, 2])
    expect(filterHouses(houses, { scope: 'extinct' }).map((h) => h.id)).toEqual([3])
    expect(filterHouses(houses, { scope: 'all', regionId: 1 }).map((h) => h.id)).toEqual([2, 1])
  })

  it('searches words and sigils', () => {
    expect(filterHouses(houses, { scope: 'all', query: 'direwolf' }).map((h) => h.id)).toEqual([2])
    expect(filterHouses(houses, { scope: 'all', query: 'never yield' }).map((h) => h.id)).toEqual([1])
  })
})
