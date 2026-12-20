import type { CharacterSummary } from '@/types/lore'
import { buildFamilyTrees, countNodes } from './family-tree'

const person = (id: number, name: string, birth: number | null, father: number | null = null, mother: number | null = null): CharacterSummary => ({
  id,
  slug: name.toLowerCase(),
  name,
  house_id: 1,
  father_id: father,
  mother_id: mother,
  gender: 'unknown',
  birth_year: birth,
  birth_year_approx: false,
  death_year: null,
  death_year_approx: false,
  titles: [],
  is_pov: false,
  is_westeros_monarch: false,
  is_bastard: false,
  portrait_url: null,
  canon: 'books',
})

describe('buildFamilyTrees', () => {
  const rickard = person(1, 'Rickard', 230)
  const ned = person(2, 'Eddard', 263, 1)
  const benjen = person(3, 'Benjen', 267, 1)
  const catelyn = person(4, 'Catelyn', 264) // married in, no parents in house
  const robb = person(5, 'Robb', 283, 2, 4)
  const arya = person(6, 'Arya', 289, 2, 4)
  const cregan = person(7, 'Cregan', 108)

  it('builds descent under fathers, ordered by birth, and separates lone members', () => {
    const { trees, others } = buildFamilyTrees([arya, robb, catelyn, benjen, ned, rickard, cregan])
    expect(trees).toHaveLength(1)
    expect(trees[0].person.name).toBe('Rickard')
    expect(trees[0].children.map((c) => c.person.name)).toEqual(['Eddard', 'Benjen'])
    expect(trees[0].children[0].children.map((c) => c.person.name)).toEqual(['Robb', 'Arya'])
    expect(countNodes(trees[0])).toBe(5)
    expect(others.map((o) => o.name)).toEqual(['Cregan', 'Catelyn'])
  })

  it('falls back to the mother when the father is not in the house', () => {
    const mother = person(10, 'Rhaenyra', 97)
    const son = person(11, 'Aegon III', 120, 99, 10)
    const { trees } = buildFamilyTrees([son, mother])
    expect(trees[0].children[0].person.name).toBe('Aegon III')
  })
})
