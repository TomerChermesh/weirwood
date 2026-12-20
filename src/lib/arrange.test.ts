import { alphabetSections, byName, countThrough, initialOf, limitSections, sectionBy, sectionId, sortName } from './arrange'

const named = (...names: string[]) => names.map((name, id) => ({ id, name }))

describe('names', () => {
  it('ignores "House" and "The" when filing', () => {
    expect(sortName('House Stark')).toBe('Stark')
    expect(sortName('The Hound')).toBe('Hound')
    expect(initialOf('House Ærys')).toBe('#')
    expect(initialOf('Élia')).toBe('E')
    expect(initialOf('House Arryn')).toBe('A')
  })

  it('sorts by the filing name in either direction', () => {
    const list = named('House Tully', 'House Arryn', 'House baratheon')
    expect([...list].sort(byName()).map((h) => h.name)).toEqual(['House Arryn', 'House baratheon', 'House Tully'])
    expect([...list].sort(byName('desc')).map((h) => h.name)).toEqual(['House Tully', 'House baratheon', 'House Arryn'])
  })
})

describe('alphabetSections', () => {
  it('makes one section per initial, in order', () => {
    const sections = alphabetSections(named('House Stark', 'House Arryn', 'House Swann', 'House Bolton'))
    expect(sections.map((s) => s.key)).toEqual(['A', 'B', 'S'])
    expect(sections[2].items.map((i) => i.name)).toEqual(['House Stark', 'House Swann'])
    expect(alphabetSections(named('House Stark', 'House Arryn'), 'desc').map((s) => s.key)).toEqual(['S', 'A'])
  })
})

describe('sectionBy', () => {
  it('keeps first-seen order, or follows an explicit order with unknown keys last', () => {
    const items = [{ r: 'reach' }, { r: 'north' }, { r: 'reach' }, { r: '?' }]
    expect(sectionBy(items, (i) => i.r).map((s) => s.key)).toEqual(['reach', 'north', '?'])
    const ordered = sectionBy(items, (i) => i.r, (k) => k.toUpperCase(), ['north', 'reach'])
    expect(ordered.map((s) => [s.key, s.label, s.items.length])).toEqual([
      ['north', 'NORTH', 1],
      ['reach', 'REACH', 2],
      ['?', '?', 1],
    ])
  })
})

describe('limitSections', () => {
  it('pages across sections and drops emptied ones', () => {
    const sections = [
      { key: 'a', label: 'a', items: [1, 2] },
      { key: 'b', label: 'b', items: [3, 4, 5] },
      { key: 'c', label: 'c', items: [6] },
    ]
    expect(limitSections(sections, 3).map((s) => s.items)).toEqual([[1, 2], [3]])
    expect(limitSections(sections, 10)).toHaveLength(3)
  })
})

describe('sectionId', () => {
  it('slugifies keys', () => {
    expect(sectionId('The North')).toBe('section-the-north')
    expect(sectionId('#')).toBe('section-other')
  })
})

describe('countThrough', () => {
  const sections = [
    { key: 'a', label: 'a', items: [1, 2] },
    { key: 'b', label: 'b', items: [3, 4, 5] },
    { key: 'c', label: 'c', items: [6] },
  ]
  it('counts every item up to the end of the section', () => {
    expect(countThrough(sections, 'a')).toBe(2)
    expect(countThrough(sections, 'b')).toBe(5)
    expect(countThrough(sections, 'c')).toBe(6)
  })
  it('falls back to everything for an unknown key', () => {
    expect(countThrough(sections, 'z')).toBe(6)
  })
})
