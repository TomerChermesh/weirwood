import { SWORD_DESIGNS, swordDesign } from './swords'

describe('swordDesign', () => {
  it('draws the named blades from their book descriptions', () => {
    expect(swordDesign('longclaw', true).pommel).toBe('wolf')
    expect(swordDesign('dawn', false).finish).toBe('milk')
    expect(swordDesign('oathkeeper', true).finish).toBe('red-black')
    expect(swordDesign('needle', false).length).toBeLessThan(1)
    expect(swordDesign('ice', true).width).toBeGreaterThan(1)
  })

  it('falls back by steel type for blades without a design', () => {
    expect(swordDesign('unknown-blade', true).finish).toBe('valyrian')
    expect(swordDesign(undefined, false).finish).toBe('steel')
  })

  it('has a design for every seeded sword', () => {
    for (const slug of ['ice', 'oathkeeper', 'widows-wail', 'longclaw', 'blackfyre', 'dark-sister', 'lady-forlorn', 'heartsbane', 'lamentation', 'nightfall', 'red-rain', 'brightroar', 'orphan-maker', 'dawn', 'needle', 'lightbringer']) {
      expect(SWORD_DESIGNS[slug], slug).toBeDefined()
    }
  })
})
