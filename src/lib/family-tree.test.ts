import type { CharacterSummary } from '@/types/lore'
import { bloodline, buildFamilyTrees, countNodes, foldAncestors, keyFigures } from './family-tree'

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
  death_revealed_in: null,
  story_until: 0,
  fate: null,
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

describe('bloodline', () => {
  const aerys = person(1, 'Aerys', 244)
  const rhaella = person(2, 'Rhaella', 245) // no parents in this set, so a root of her own
  const rhaegar = person(3, 'Rhaegar', 259, 1, 2)
  const viserys = person(4, 'Viserys', 276, 1, 2)
  const dany = { ...person(5, 'Daenerys', 284, 1, 2), portrait_url: '/portraits/daenerys-targaryen-384.webp', is_pov: true }
  const aegon = person(6, 'Aegon', 281, 3)
  const maekar = person(7, 'Maekar', 200)
  const egg = { ...person(8, 'Aegon V', 233, 7), is_westeros_monarch: true }
  const jaehaerys = person(9, 'Jaehaerys II', 225 + 0, 8)
  const members = [aerys, rhaella, rhaegar, viserys, dany, aegon, maekar, egg, jaehaerys]
  aerys.father_id = 9

  it('walks the direct line up and finds siblings and children', () => {
    const line = bloodline(members, 5)
    expect(line?.ancestors.map((a) => a.name)).toEqual(['Maekar', 'Aegon V', 'Jaehaerys II', 'Aerys'])
    expect(line?.siblings.map((s) => s.name)).toEqual(['Rhaegar', 'Viserys'])
    expect(line?.children).toEqual([])
    expect(bloodline(members, 3)?.children.map((c) => c.name)).toEqual(['Aegon'])
  })

  it('returns null for someone outside the house', () => {
    expect(bloodline(members, 99)).toBeNull()
  })

  it('survives a cycle in bad data', () => {
    const a = person(1, 'A', 1, 2)
    const b = person(2, 'B', 2, 1)
    expect(bloodline([a, b], 1)?.ancestors.map((x) => x.name)).toEqual(['B'])
  })

  it('ranks portraits, monarchs and point-of-view characters first', () => {
    expect(keyFigures(members).map((m) => m.name)).toEqual(['Daenerys', 'Aegon V'])
  })

  it('folds a long line of forebears', () => {
    expect(foldAncestors([1, 2, 3, 4, 5, 6, 7])).toEqual({ start: [1], hidden: 3, end: [5, 6, 7] })
    expect(foldAncestors([1, 2, 3])).toEqual({ start: [1, 2, 3], hidden: 0, end: [] })
  })
})
