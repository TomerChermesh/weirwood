import type { Era, TimelineEntry } from '@/types/lore'
import { filterEvents, groupEventsByEra } from './timeline'

const era = (id: number, slug: string, start: number, end: number, sort: number): Era => ({
  id,
  slug,
  name: slug,
  start_year: start,
  end_year: end,
  summary: null,
  sort,
})

const event = (over: Partial<TimelineEntry>): TimelineEntry => ({
  id: 1,
  slug: 'e',
  name: 'Event',
  kind: 'battle',
  year: 0,
  endYear: null,
  yearApprox: false,
  eraId: null,
  location: null,
  summary: null,
  outcome: null,
  importance: 2,
  canon: 'books',
  sources: [],
  wikiUrl: null,
  revealedIn: 0,
  houseIds: [],
  characterIds: [],
  ...over,
})

const eras = [era(2, 'conquest', -2, 37, 1), era(1, 'old', -12000, -2, 0), era(3, 'dance', 103, 131, 2)]
const events = [
  event({ id: 1, name: 'Red Wedding', year: 299, importance: 1, houseIds: [10] }),
  event({ id: 2, name: 'Field of Fire', year: -1, importance: 1, location: 'The Reach', houseIds: [20] }),
  event({ id: 3, name: 'Minor skirmish', year: 130, importance: 3 }),
  event({ id: 4, name: 'Dánce', year: 129, importance: 2, eraId: 3 }),
  event({ id: 5, name: 'Undated', year: null, importance: 1 }),
]

describe('filterEvents', () => {
  it('limits by depth and drops undated events', () => {
    expect(filterEvents(events, { depth: 'landmarks' }).map((e) => e.id)).toEqual([1, 2])
    expect(filterEvents(events, { depth: 'major' }).map((e) => e.id)).toEqual([1, 2, 4])
    expect(filterEvents(events, { depth: 'all' })).toHaveLength(4)
  })

  it('searches across all depths, ignoring accents and case', () => {
    expect(filterEvents(events, { depth: 'landmarks', query: 'skirmish' }).map((e) => e.id)).toEqual([3])
    expect(filterEvents(events, { depth: 'landmarks', query: 'dance' }).map((e) => e.id)).toEqual([4])
    expect(filterEvents(events, { depth: 'all', query: 'reach' }).map((e) => e.id)).toEqual([2])
  })

  it('filters by house', () => {
    expect(filterEvents(events, { depth: 'all', houseId: 10 }).map((e) => e.id)).toEqual([1])
  })
})

describe('groupEventsByEra', () => {
  it('groups in era order, using era id first and the year span second', () => {
    const groups = groupEventsByEra(filterEvents(events, { depth: 'all' }), eras)
    expect(groups.map((g) => g.era.slug)).toEqual(['conquest', 'dance'])
    expect(groups[0].events.map((e) => e.id)).toEqual([2])
    expect(groups[1].events.map((e) => e.id)).toEqual([4, 3, 1])
  })

  it('puts years beyond the last era into the last era', () => {
    const groups = groupEventsByEra([event({ id: 9, year: 299 })], eras)
    expect(groups[0].era.slug).toBe('dance')
  })
})
