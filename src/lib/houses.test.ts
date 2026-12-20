import type { HouseSummary } from '@/types/lore'
import { arrangeHouses, filterHouses } from './houses'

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

describe('arrangeHouses', () => {
  const regions = [
    { id: 2, name: 'The Reach', sort: 1 },
    { id: 1, name: 'The North', sort: 0 },
  ]
  const list = [
    house({ id: 1, name: 'House Umber', region_id: 1 }),
    house({ id: 2, name: 'House Stark', region_id: 1, is_great: true }),
    house({ id: 3, name: 'House Tyrell', region_id: 2, is_great: true }),
    house({ id: 4, name: 'House Nowhere', region_id: null }),
  ]

  it('groups by region in map order, great houses first, unknown last', () => {
    const sections = arrangeHouses(list, 'region', regions)
    expect(sections.map((s) => s.label)).toEqual(['The North', 'The Reach', 'Region unknown'])
    expect(sections[0].items.map((h) => h.name)).toEqual(['House Stark', 'House Umber'])
  })

  it('splits A–Z by initial and keeps featured flat', () => {
    expect(arrangeHouses(list, 'az', regions).map((s) => s.key)).toEqual(['N', 'S', 'T', 'U'])
    expect(arrangeHouses(list, 'za', regions).map((s) => s.key)).toEqual(['U', 'T', 'S', 'N'])
    expect(arrangeHouses(list, 'featured', regions)).toHaveLength(1)
  })
})
