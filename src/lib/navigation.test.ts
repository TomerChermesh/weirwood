import { navDirection, transitionName } from './navigation'

describe('navDirection', () => {
  it('goes forward into detail pages and back out of them', () => {
    expect(navDirection('/houses', '/houses/stark')).toBe('forward')
    expect(navDirection('/houses/stark', '/houses')).toBe('back')
    expect(navDirection('/characters/jon-snow', '/')).toBe('back')
    expect(navDirection('/', '/timeline')).toBe('forward')
  })

  it('moves across between siblings and ignores query strings', () => {
    expect(navDirection('/houses', '/timeline')).toBe('across')
    expect(navDirection('/houses/stark', '/characters/jon-snow')).toBe('across')
    expect(navDirection('/houses?scope=great', '/houses/stark?x=1')).toBe('forward')
  })
})

describe('transitionName', () => {
  it('produces safe CSS identifiers', () => {
    expect(transitionName('sigil', "baratheon-of-king's-landing")).toBe('sigil-baratheon-of-kings-landing')
  })
})
