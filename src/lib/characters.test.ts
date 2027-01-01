import type { CharacterSummary } from '@/types/lore'
import { arrangeCharacters, eraOf, filterCharacters } from './characters'

const person = (over: Partial<CharacterSummary>): CharacterSummary => ({
  id: 1,
  slug: 'x',
  name: 'X',
  house_id: null,
  father_id: null,
  mother_id: null,
  gender: 'unknown',
  birth_year: null,
  birth_year_approx: false,
  death_year: null,
  death_year_approx: false,
  titles: [],
  is_pov: false,
  is_westeros_monarch: false,
  is_bastard: false,
  portrait_url: null,
  canon: 'books',
  death_revealed_in: null,
  story_until: 0,
  fate: null,
  ...over,
})

const eras = [
  { slug: 'dance', name: 'The Dance', start_year: 103, end_year: 131, sort: 1 },
  { slug: 'conquest', name: 'Conquest', start_year: -2, end_year: 37, sort: 0 },
  { slug: 'war', name: 'The War', start_year: 260, end_year: 302, sort: 2 },
]
const houses = [
  { id: 1, name: 'House Stark', is_great: true },
  { id: 2, name: 'House Arryn', is_great: true },
  { id: 3, name: 'House Umber', is_great: false },
]
const people = [
  person({ id: 1, name: 'Aegon III Targaryen', birth_year: 120, death_year: 157 }),
  person({ id: 2, name: 'Aegon I Targaryen', birth_year: -27 }),
  person({ id: 3, name: 'Jon Snow', birth_year: 283, house_id: 1, is_pov: true }),
  person({ id: 4, name: 'Arya Stark', birth_year: 289, house_id: 1, is_pov: true }),
  person({ id: 5, name: 'Mystery', house_id: 3 }),
]

describe('filterCharacters', () => {
  it('puts POV characters first in the featured order', () => {
    expect(filterCharacters(people, { scope: 'all' }).map((c) => c.id).slice(0, 2)).toEqual([4, 3])
  })
})

describe('eraOf', () => {
  it('uses the birth year, falls back to death, and clamps to the last era', () => {
    expect(eraOf({ birth_year: 120, death_year: null }, eras)?.slug).toBe('dance')
    expect(eraOf({ birth_year: null, death_year: 10 }, eras)?.slug).toBe('conquest')
    expect(eraOf({ birth_year: 400, death_year: null }, eras)?.slug).toBe('war')
    expect(eraOf({ birth_year: null, death_year: null }, eras)).toBeNull()
  })
})

describe('arrangeCharacters', () => {
  it('groups chronologically by era with the undated last', () => {
    const sections = arrangeCharacters(people, 'era', { eras, houses })
    expect(sections.map((s) => s.label)).toEqual(['Conquest', 'The Dance', 'The War', 'Dates unknown'])
    expect(sections[2].items.map((c) => c.name)).toEqual(['Jon Snow', 'Arya Stark'])
  })

  it('groups by house, great houses first, houseless last', () => {
    const sections = arrangeCharacters(people, 'house', { eras, houses })
    expect(sections.map((s) => s.label)).toEqual(['House Stark', 'House Umber', 'No house'])
    expect(sections[0].items.map((c) => c.name)).toEqual(['Arya Stark', 'Jon Snow'])
  })
})
