import type { FeatureCollection, Geometry } from 'geojson'
import { queryOptions } from '@tanstack/react-query'
import type { LabelProps, Place, PlaceProps } from '@/lib/world-map'

/** The GeoJSON files in public/map (see data-pipeline/map_data.py). */
export const MAP_LAYERS = ['land', 'lakes', 'rivers', 'roads', 'wall', 'landscape', 'political', 'labels', 'places'] as const
export type MapLayerName = (typeof MAP_LAYERS)[number]

export type MapLayers = Record<MapLayerName, FeatureCollection<Geometry, Record<string, unknown>>>

const loadLayer = async (name: MapLayerName): Promise<MapLayers[MapLayerName]> => {
  const res = await fetch(`/map/${name}.geojson`)
  if (!res.ok) throw new Error(`Map layer ${name} failed to load (${res.status})`)
  return (await res.json()) as MapLayers[MapLayerName]
}

export const loadMapLayers = async (): Promise<MapLayers> => {
  const entries = await Promise.all(MAP_LAYERS.map(async (name) => [name, await loadLayer(name)] as const))
  return Object.fromEntries(entries) as MapLayers
}

/** The places layer as plain objects, for search and the details panel. */
export const placesOf = (layers: MapLayers): Place[] =>
  layers.places.features.flatMap((f) =>
    f.geometry.type === 'Point'
      ? [{ ...(f.properties as unknown as PlaceProps), x: f.geometry.coordinates[0], y: f.geometry.coordinates[1] }]
      : [],
  )

export const labelsOf = (layers: MapLayers): (LabelProps & { x: number; y: number })[] =>
  layers.labels.features.flatMap((f) =>
    f.geometry.type === 'Point'
      ? [{ ...(f.properties as unknown as LabelProps), x: f.geometry.coordinates[0], y: f.geometry.coordinates[1] }]
      : [],
  )

export const mapQueries = {
  layers: () => queryOptions({ queryKey: ['map-layers'], queryFn: loadMapLayers, staleTime: Infinity, gcTime: 1000 * 60 * 60 }),
}
