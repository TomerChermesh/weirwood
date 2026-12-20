import * as dragonsModule from './dragons'
import { UNKNOWN_DRAGON, dragonColour, dragonPalette, dragonTones } from './dragons'

describe('dragonTones', () => {
  it('reads colours in the order the description names them', () => {
    expect(dragonTones('Gold scales, pink wing membranes')).toEqual(['#d4a843', '#e39aa6'])
    expect(dragonTones('Cobalt blue wings, copper claws, crest and belly')).toEqual(['#2a4a9a', '#b06a3a'])
    expect(dragonTones(null)).toEqual([])
  })
})

describe('dragonPalette', () => {
  it('puts the named wing colour on the wings', () => {
    const sunfyre = dragonPalette('Gold scales, pink wing membranes')
    expect(sunfyre.body).toBe('#d4a843')
    expect(sunfyre.wings).toBe('#e39aa6')
  })

  it('finds eye and crest accents', () => {
    expect(dragonPalette('Bronze with greenish-blue highlights, bright green eyes').accent).toBe('#2f6b3a')
    expect(dragonPalette('Scarlet scales, pink wings, copper crest and horns')).toMatchObject({ body: '#b3241c', wings: '#e39aa6', accent: '#b06a3a' })
  })

  it('falls back to one colour, and marks undescribed dragons', () => {
    expect(dragonPalette('Mud brown')).toMatchObject({ body: '#6e4a2b', wings: '#6e4a2b', known: true })
    expect(dragonPalette(null)).toMatchObject({ body: UNKNOWN_DRAGON, known: false })
    expect(dragonColour('Coal black, Green (eyes)')).toBe('#1f1a1a')
  })
})

describe('shade', () => {
  it('darkens and lightens', () => {
    const { shade } = dragonsModule
    expect(shade('#808080', -0.5)).toBe('#404040')
    expect(shade('#000000', 0.5)).toBe('#808080')
  })
})
