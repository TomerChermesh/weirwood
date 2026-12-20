import type { Era, TimelineEntry } from '@/types/lore'

export type TimelineDepth = 'landmarks' | 'major' | 'all'

const MAX_IMPORTANCE: Record<TimelineDepth, number> = { landmarks: 1, major: 2, all: 3 }

export interface TimelineFilter {
  depth: TimelineDepth
  query?: string
  houseId?: number | null
}

const normalize = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')

export const filterEvents = (events: TimelineEntry[], { depth, query = '', houseId = null }: TimelineFilter): TimelineEntry[] => {
  const q = normalize(query.trim())
  return events.filter((e) => {
    if (e.year === null) return false
    if (!q && e.importance > MAX_IMPORTANCE[depth]) return false
    if (houseId !== null && !e.houseIds.includes(houseId)) return false
    if (q) {
      const hay = normalize([e.name, e.location ?? '', e.summary ?? '', e.outcome ?? ''].join(' '))
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export interface EraGroup {
  era: Era
  events: TimelineEntry[]
}

/** Groups events into their era (by era id, falling back to the era whose span contains the year), in era order. */
export const groupEventsByEra = (events: TimelineEntry[], eras: Era[]): EraGroup[] => {
  const ordered = [...eras].sort((a, b) => a.sort - b.sort)
  const byId = new Map(ordered.map((e) => [e.id, e]))
  const findEra = (event: TimelineEntry): Era | undefined => {
    if (event.eraId !== null && byId.has(event.eraId)) return byId.get(event.eraId)
    const y = event.year ?? 0
    return ordered.find((era) => (era.start_year ?? -Infinity) <= y && y < (era.end_year ?? Infinity)) ?? ordered.at(-1)
  }
  const groups = new Map<number, TimelineEntry[]>()
  for (const event of events) {
    const era = findEra(event)
    if (!era) continue
    const list = groups.get(era.id) ?? []
    list.push(event)
    groups.set(era.id, list)
  }
  return ordered
    .filter((era) => groups.has(era.id))
    .map((era) => ({
      era,
      events: (groups.get(era.id) ?? []).sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || a.importance - b.importance || a.name.localeCompare(b.name)),
    }))
}
