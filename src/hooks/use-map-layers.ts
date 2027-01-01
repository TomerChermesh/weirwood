import { useQuery } from '@tanstack/react-query'
import { mapQueries } from '@/api/map'

export const useMapLayers = () => useQuery(mapQueries.layers())
