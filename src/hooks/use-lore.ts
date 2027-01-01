import { useQuery } from '@tanstack/react-query'
import { loreQueries } from '@/api/queries'

export const useEras = () => useQuery(loreQueries.eras())
export const useRegions = () => useQuery(loreQueries.regions())
export const useSources = () => useQuery(loreQueries.sources())
export const useHouses = () => useQuery(loreQueries.houses())
export const useCharacters = () => useQuery(loreQueries.characters())
export const useEvents = () => useQuery(loreQueries.events())
export const useSwords = () => useQuery(loreQueries.swords())
export const useDragons = () => useQuery(loreQueries.dragons())
export const useJourneys = () => useQuery(loreQueries.journeys())

export const useHouse = (slug: string) => useQuery({ ...loreQueries.house(slug), enabled: Boolean(slug) })
export const useCharacter = (slug: string) => useQuery({ ...loreQueries.character(slug), enabled: Boolean(slug) })
export const useSword = (slug: string) => useQuery({ ...loreQueries.sword(slug), enabled: Boolean(slug) })
export const useDragon = (slug: string) => useQuery({ ...loreQueries.dragon(slug), enabled: Boolean(slug) })
