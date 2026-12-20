import { ageAt, formatSpan, formatYear, lifespanLabel, timelinePosition } from './years'

describe('formatYear', () => {
  it('formats AC and BC years', () => {
    expect(formatYear(298)).toBe('298 AC')
    expect(formatYear(-700)).toBe('700 BC')
    expect(formatYear(-12000)).toBe('12,000 BC')
  })

  it('marks approximate years and handles unknowns', () => {
    expect(formatYear(130, true)).toBe('c. 130 AC')
    expect(formatYear(null)).toBe('Unknown')
    expect(formatYear(undefined)).toBe('Unknown')
  })
})

describe('formatSpan', () => {
  it('collapses spans on the same side of the Conquest', () => {
    expect(formatSpan({ start: 129, end: 131 })).toBe('129–131 AC')
    expect(formatSpan({ start: -2, end: 1 })).toBe('2 BC – 1 AC')
  })

  it('falls back to a single year', () => {
    expect(formatSpan({ start: 283, end: 283 })).toBe('283 AC')
    expect(formatSpan({ start: null, end: 300 })).toBe('300 AC')
    expect(formatSpan({ start: null, end: null })).toBe('Unknown')
  })
})

describe('ageAt / lifespanLabel', () => {
  it('computes ages and rejects impossible ones', () => {
    expect(ageAt(263, 299)).toBe(36)
    expect(ageAt(300, 299)).toBeNull()
    expect(ageAt(null, 299)).toBeNull()
  })

  it('builds readable lifespans', () => {
    expect(lifespanLabel(263, 299)).toBe('263 AC – 299 AC (aged 36)')
    expect(lifespanLabel(284, null)).toBe('Born 284 AC')
    expect(lifespanLabel(null, null)).toBe('Dates unknown')
    expect(lifespanLabel(null, 130, { deathApprox: true })).toBe('? – c. 130 AC')
  })
})

describe('timelinePosition', () => {
  const range = { minYear: -12000, maxYear: 300 }

  it('keeps positions within [0, 1] and ordered', () => {
    const conquest = timelinePosition(1, range)
    const dance = timelinePosition(130, range)
    const doom = timelinePosition(-102, range)
    expect(timelinePosition(-12000, range)).toBe(0)
    expect(timelinePosition(300, range)).toBe(1)
    expect(doom).toBeLessThan(conquest)
    expect(conquest).toBeLessThan(dance)
  })
})
