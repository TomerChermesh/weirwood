import { describe, expect, it } from 'vitest'
import {
  boundsAround,
  journeyPath,
  journeyStops,
  labelMinZoom,
  minZoomClass,
  parseView,
  placeMinZoom,
  searchPlaces,
  stepsByBook,
  visibleSteps,
  zoomClasses,
  type Place,
} from '@/lib/world-map'
import type { JourneyStep } from '@/types/lore'

const step = (seq: number, book: number, place: string, x = seq, y = seq): JourneyStep => ({
  seq,
  book,
  place,
  place_name: place,
  x,
  y,
  note: '',
})

const place = (name: string, kind = 'castle'): Place => ({ slug: name.toLowerCase(), name, kind, size: 3, confirmed: true, houses: [], x: 0, y: 0 })

describe('parseView', () => {
  it('falls back to the whole world', () => {
    expect(parseView('essos')).toBe('essos')
    expect(parseView('westeros')).toBe('westeros')
    expect(parseView('mars')).toBe('world')
    expect(parseView(null)).toBe('world')
  })
})

describe('zoom thresholds', () => {
  it('shows cities before castles and castles with houses before others', () => {
    expect(placeMinZoom({ kind: 'city', houses: [] })).toBeLessThan(placeMinZoom({ kind: 'castle', houses: ['stark'] }))
    expect(placeMinZoom({ kind: 'castle', houses: ['stark'] })).toBeLessThan(placeMinZoom({ kind: 'castle', houses: [] }))
    expect(labelMinZoom({ size: 5 })).toBeLessThan(labelMinZoom({ size: 2 }))
  })

  it('names classes so a container at a zoom reveals every label from a lower step', () => {
    expect(minZoomClass(4.5)).toBe('wm-min-4-5')
    expect(zoomClasses(4.5)).toContain('wm-at-4-5')
    expect(zoomClasses(4.5)).toContain('wm-at-3')
    expect(zoomClasses(4.5)).not.toContain('wm-at-5')
  })
})

describe('searchPlaces', () => {
  const places = [place('Winterfell'), place('Riverrun'), place("King's Landing", 'city'), place('Lannisport', 'city')]

  it('puts names that start with the query first', () => {
    expect(searchPlaces(places, 'lan').map((p) => p.name)).toEqual(["King's Landing", 'Lannisport'])
    expect(searchPlaces(places, 'run').map((p) => p.name)).toEqual(['Riverrun'])
  })

  it('ignores case, accents and punctuation, and returns nothing for an empty query', () => {
    expect(searchPlaces(places, 'KINGS')).toHaveLength(1)
    expect(searchPlaces(places, '  ')).toEqual([])
  })
})

describe('journeys', () => {
  const steps = [step(1, 1, 'winterfell'), step(2, 1, 'kl'), step(3, 2, 'kl'), step(4, 4, 'braavos'), step(5, 5, 'braavos')]

  it('hides steps from books the reader has not finished', () => {
    expect(visibleSteps(steps, 2).map((s) => s.seq)).toEqual([1, 2, 3])
    expect(visibleSteps(steps, null)).toHaveLength(5)
    expect(visibleSteps(steps, 0)).toEqual([])
  })

  it('makes one stop per place with every step number', () => {
    expect(journeyStops(steps).map((s) => [s.place, s.numbers])).toEqual([
      ['winterfell', [1]],
      ['kl', [2, 3]],
      ['braavos', [4, 5]],
    ])
  })

  it('draws the route without repeating a place twice in a row', () => {
    expect(journeyPath(steps)).toEqual([
      [1, 1],
      [2, 2],
      [4, 4],
    ])
  })

  it('groups steps by book in reading order', () => {
    expect(stepsByBook(steps).map((g) => [g.book, g.steps.map((s) => s.number)])).toEqual([
      [1, [1, 2]],
      [2, [3]],
      [4, [4]],
      [5, [5]],
    ])
  })

  it('pads bounds around the stops', () => {
    expect(boundsAround([{ x: 0, y: 0 }, { x: 10, y: 5 }], 1)).toEqual([
      [-1, -1],
      [6, 11],
    ])
    expect(boundsAround([])).toBeNull()
  })
})
