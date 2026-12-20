import { dragonColour } from './dragons'

describe('dragonColour', () => {
  it('picks the first recognised colour in priority order', () => {
    expect(dragonColour('Black (scales and wings), red flame')).toBe('#1f1a1a')
    expect(dragonColour('Pale blue with silver')).toBe('#3e5f9c')
    expect(dragonColour(null)).toBe('#5a4a3a')
  })
})
