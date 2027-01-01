/**
 * Pure helpers for the world map. Map data lives in public/map as GeoJSON in map units: x grows east, y grows north
 * (Leaflet's CRS.Simple takes them as [y, x]). See data-pipeline/map_data.py.
 */
import { isHidden, type ReadUpTo } from '@/lib/spoilers'
import type { JourneyStep } from '@/types/lore'

export type MapView = 'world' | 'westeros' | 'essos'

/** [[south, west], [north, east]] in map units. */
export type Bounds = [[number, number], [number, number]]

export const MAP_VIEWS: { value: MapView; label: string; bounds: Bounds }[] = [
  { value: 'world', label: 'Known world', bounds: [[-39, -1], [49.5, 119]] },
  { value: 'westeros', label: 'Westeros', bounds: [[-12, -1], [49.5, 32]] },
  { value: 'essos', label: 'Essos', bounds: [[-33, 27], [28, 100]] },
]

/** The area the map may be dragged within: the data's extent with a margin of sea. */
export const MAX_BOUNDS: Bounds = [[-75, -70], [85, 190]]

export const parseView = (raw: string | null): MapView =>
  raw === 'westeros' || raw === 'essos' ? raw : 'world'

export const viewBounds = (view: MapView): Bounds => MAP_VIEWS.find((v) => v.value === view)?.bounds ?? MAP_VIEWS[0].bounds

export interface PlaceProps {
  slug: string
  name: string
  kind: 'city' | 'town' | 'castle' | 'ruin' | 'other' | string
  size: number | null
  confirmed: boolean
  houses: string[]
}

export interface Place extends PlaceProps {
  x: number
  y: number
}

export interface LabelProps {
  name: string
  type: string
  size: number | null
}

/** Cities named on the whole-world view; other cities show their dot there and their name from zoom 3.5. */
export const MAJOR_CITIES = new Set(['king-s-landing', 'oldtown', 'lannisport', 'white-harbor', 'braavos', 'volantis', 'meereen', 'qarth', 'vaes-dothrak', 'astapor'])

/** The zoom from which a place's name shows (its dot may show earlier, see placeDotZoom). Cities first, then towns, castles, ruins and the rest. */
export const placeMinZoom = (p: Pick<PlaceProps, 'kind' | 'houses'>): number => {
  switch (p.kind) {
    case 'city':
      return 2.5
    case 'town':
      return 4
    case 'castle':
      return p.houses.length > 0 ? 4.5 : 5
    case 'ruin':
      return 5.5
    default:
      return 6
  }
}

/** The zoom from which a place's dot shows. */
export const placeDotZoom = (p: Pick<PlaceProps, 'kind' | 'houses'>): number => (p.kind === 'city' ? 2.5 : placeMinZoom(p))

/** The zoom from which a place's name shows. */
export const placeNameZoom = (p: Pick<PlaceProps, 'slug' | 'kind' | 'houses'>): number =>
  p.kind === 'city' && !MAJOR_CITIES.has(p.slug) ? 3.5 : placeMinZoom(p)

/** The zoom from which a region or sea name shows; larger areas appear earlier. */
export const labelMinZoom = (l: Pick<LabelProps, 'size'>): number => {
  const size = l.size ?? 2
  if (size >= 5) return 2.5
  if (size === 4) return 3.5
  if (size === 3) return 4
  return 5
}

export const ZOOM_STEPS = [2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6] as const

/** Class for the smallest zoom step at or above `zoom` (used to show labels from that zoom on). */
export const minZoomClass = (zoom: number): string => `wm-min-${String(zoom).replace('.', '-')}`

/** Classes for the map container at a zoom: one per step already reached. */
export const zoomClasses = (zoom: number): string[] =>
  ZOOM_STEPS.filter((z) => zoom >= z - 0.01).map((z) => `wm-at-${String(z).replace('.', '-')}`)

const normalize = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Places whose name matches the query, names that start with it first. */
export const searchPlaces = (places: Place[], query: string, limit = 8): Place[] => {
  const q = normalize(query)
  if (!q) return []
  const starts: Place[] = []
  const contains: Place[] = []
  for (const p of places) {
    const n = normalize(p.name)
    if (n.startsWith(q) || n.split(' ').some((w) => w.startsWith(q))) starts.push(p)
    else if (n.includes(q)) contains.push(p)
  }
  const byName = (a: Place, b: Place) => a.name.localeCompare(b.name)
  return [...starts.sort(byName), ...contains.sort(byName)].slice(0, limit)
}

/** Steps the reader may see under the spoiler shield. */
export const visibleSteps = (steps: JourneyStep[], readUpTo: ReadUpTo): JourneyStep[] =>
  steps.filter((s) => !isHidden(s.book, readUpTo))

export interface JourneyStop {
  place: string
  name: string
  x: number
  y: number
  /** Step numbers (1-based, in reading order) that happen here. */
  numbers: number[]
}

/** One marker per place, listing every step number that happens there, in order of first visit. */
export const journeyStops = (steps: JourneyStep[]): JourneyStop[] => {
  const stops = new Map<string, JourneyStop>()
  steps.forEach((s, i) => {
    const stop = stops.get(s.place) ?? { place: s.place, name: s.place_name, x: s.x, y: s.y, numbers: [] }
    stop.numbers.push(i + 1)
    stops.set(s.place, stop)
  })
  return [...stops.values()]
}

/** The route as [y, x] pairs, skipping repeats of the same place in a row. */
export const journeyPath = (steps: JourneyStep[]): [number, number][] => {
  const path: [number, number][] = []
  let last = ''
  for (const s of steps) {
    if (s.place === last) continue
    path.push([s.y, s.x])
    last = s.place
  }
  return path
}

/** Bounds around a set of points with a little padding, or null when there are none. */
export const boundsAround = (points: { x: number; y: number }[], pad = 1.5): Bounds | null => {
  if (points.length === 0) return null
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  return [
    [Math.min(...ys) - pad, Math.min(...xs) - pad],
    [Math.max(...ys) + pad, Math.max(...xs) + pad],
  ]
}

/** Groups steps by book, keeping reading order. */
export const stepsByBook = (steps: JourneyStep[]): { book: number; steps: { step: JourneyStep; number: number }[] }[] => {
  const groups: { book: number; steps: { step: JourneyStep; number: number }[] }[] = []
  steps.forEach((step, i) => {
    const last = groups[groups.length - 1]
    if (last && last.book === step.book) last.steps.push({ step, number: i + 1 })
    else groups.push({ book: step.book, steps: [{ step, number: i + 1 }] })
  })
  return groups
}

export const KIND_LABELS: Record<string, string> = {
  city: 'City',
  town: 'Town',
  castle: 'Castle',
  ruin: 'Ruin',
  other: 'Place',
}
