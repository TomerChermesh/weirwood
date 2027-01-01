import { bookTitle, isHidden, parseReadUpTo, readUpToLabel, shieldedLifespan, visibleDeathYear, visibleEvents } from './spoilers'

const robb = { birth_year: 283, birth_year_approx: false, death_year: 299, death_year_approx: false, death_revealed_in: 3 }

describe('isHidden', () => {
  it('hides what later books reveal, and nothing when the shield is off', () => {
    expect(isHidden(3, 2)).toBe(true)
    expect(isHidden(3, 3)).toBe(false)
    expect(isHidden(0, 0)).toBe(false)
    expect(isHidden(5, null)).toBe(false)
    expect(isHidden(null, 0)).toBe(false)
  })
})

describe('deaths', () => {
  it('leaves a later death out of the lifespan', () => {
    expect(visibleDeathYear(robb, 2)).toBeNull()
    expect(shieldedLifespan(robb, 2)).not.toContain('299')
    expect(shieldedLifespan(robb, 3)).toContain('299')
    expect(shieldedLifespan(robb, null)).toContain('299')
  })
})

describe('visibleEvents', () => {
  it('counts what it hides', () => {
    const events = [{ revealedIn: 0 }, { revealedIn: 1 }, { revealedIn: 3 }, { revealedIn: 5 }]
    expect(visibleEvents(events, 1)).toEqual({ shown: events.slice(0, 2), hidden: 2 })
    expect(visibleEvents(events, null).hidden).toBe(0)
  })
})

describe('settings', () => {
  it('parses stored values safely', () => {
    expect(parseReadUpTo('3')).toBe(3)
    expect(parseReadUpTo('0')).toBe(0)
    expect(parseReadUpTo(null)).toBeNull()
    expect(parseReadUpTo('9')).toBeNull()
    expect(parseReadUpTo('abc')).toBeNull()
  })
  it('labels the setting and names books', () => {
    expect(readUpToLabel(null)).toBe('Spoilers shown')
    expect(readUpToLabel(0)).toBe('No books read')
    expect(readUpToLabel(2)).toBe('Read up to book 2')
    expect(bookTitle(3)).toBe('A Storm of Swords')
  })
})
