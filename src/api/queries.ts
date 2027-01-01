import { queryOptions } from '@tanstack/react-query'
import {
  getCharacter,
  getDragon,
  getHouse,
  getSword,
  listCharacters,
  listDragons,
  listEras,
  listEvents,
  listHouses,
  listJourneys,
  listRegions,
  listSources,
  listSwords,
} from '@/api/lore'

/** Lore barely changes, so cached results stay fresh for the whole visit. */
const STATIC = { staleTime: Infinity, gcTime: 1000 * 60 * 60 } as const

export const loreQueries = {
  eras: () => queryOptions({ queryKey: ['eras'], queryFn: listEras, ...STATIC }),
  regions: () => queryOptions({ queryKey: ['regions'], queryFn: listRegions, ...STATIC }),
  sources: () => queryOptions({ queryKey: ['sources'], queryFn: listSources, ...STATIC }),
  houses: () => queryOptions({ queryKey: ['houses'], queryFn: listHouses, ...STATIC }),
  characters: () => queryOptions({ queryKey: ['characters'], queryFn: listCharacters, ...STATIC }),
  events: () => queryOptions({ queryKey: ['events'], queryFn: listEvents, ...STATIC }),
  swords: () => queryOptions({ queryKey: ['swords'], queryFn: listSwords, ...STATIC }),
  dragons: () => queryOptions({ queryKey: ['dragons'], queryFn: listDragons, ...STATIC }),
  journeys: () => queryOptions({ queryKey: ['journeys'], queryFn: listJourneys, ...STATIC }),
  house: (slug: string) => queryOptions({ queryKey: ['house', slug], queryFn: () => getHouse(slug), ...STATIC }),
  character: (slug: string) => queryOptions({ queryKey: ['character', slug], queryFn: () => getCharacter(slug), ...STATIC }),
  sword: (slug: string) => queryOptions({ queryKey: ['sword', slug], queryFn: () => getSword(slug), ...STATIC }),
  dragon: (slug: string) => queryOptions({ queryKey: ['dragon', slug], queryFn: () => getDragon(slug), ...STATIC }),
}
