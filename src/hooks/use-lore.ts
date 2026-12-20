import { useQuery } from '@tanstack/react-query'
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
  listRegions,
  listSources,
  listSwords,
} from '@/api/lore'

/** Lore barely changes, so cached results stay fresh for the whole visit. */
const STATIC = { staleTime: Infinity, gcTime: 1000 * 60 * 60 } as const

export const useEras = () => useQuery({ queryKey: ['eras'], queryFn: listEras, ...STATIC })
export const useRegions = () => useQuery({ queryKey: ['regions'], queryFn: listRegions, ...STATIC })
export const useSources = () => useQuery({ queryKey: ['sources'], queryFn: listSources, ...STATIC })
export const useHouses = () => useQuery({ queryKey: ['houses'], queryFn: listHouses, ...STATIC })
export const useCharacters = () => useQuery({ queryKey: ['characters'], queryFn: listCharacters, ...STATIC })
export const useEvents = () => useQuery({ queryKey: ['events'], queryFn: listEvents, ...STATIC })
export const useSwords = () => useQuery({ queryKey: ['swords'], queryFn: listSwords, ...STATIC })
export const useDragons = () => useQuery({ queryKey: ['dragons'], queryFn: listDragons, ...STATIC })

export const useHouse = (slug: string) =>
  useQuery({ queryKey: ['house', slug], queryFn: () => getHouse(slug), enabled: Boolean(slug), ...STATIC })
export const useCharacter = (slug: string) =>
  useQuery({ queryKey: ['character', slug], queryFn: () => getCharacter(slug), enabled: Boolean(slug), ...STATIC })
export const useSword = (slug: string) =>
  useQuery({ queryKey: ['sword', slug], queryFn: () => getSword(slug), enabled: Boolean(slug), ...STATIC })
export const useDragon = (slug: string) =>
  useQuery({ queryKey: ['dragon', slug], queryFn: () => getDragon(slug), enabled: Boolean(slug), ...STATIC })
