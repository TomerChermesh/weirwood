import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useRef } from 'react'
import type * as React from 'react'
import { labelsOf, placesOf, type MapLayers } from '@/api/map'
import {
  labelMinZoom,
  MAX_BOUNDS,
  minZoomClass,
  placeDotZoom,
  placeNameZoom,
  zoomClasses,
  type Bounds,
  type JourneyStop,
} from '@/lib/world-map'
import { escapeHtml } from '@/utils/html'
import { cn } from '@/utils/cn'

/** Where the map should look: a whole area, or one place. `key` changes whenever the map should move. */
export type MapTarget = { key: string; bounds: Bounds } | { key: string; point: { x: number; y: number } }

interface WorldMapProps {
  layers: MapLayers
  target: MapTarget
  journey: { path: [number, number][]; stops: JourneyStop[] } | null
  selectedPlace: string | null
  onSelectPlace: (slug: string) => void
  reducedMotion: boolean
  className?: string
}

const VECTOR_LAYERS: { name: keyof MapLayers; className: string }[] = [
  { name: 'land', className: 'wm-land' },
  { name: 'landscape', className: 'wm-landscape' },
  { name: 'political', className: 'wm-border' },
  { name: 'lakes', className: 'wm-lake' },
  { name: 'rivers', className: 'wm-river' },
  { name: 'roads', className: 'wm-road' },
  { name: 'wall', className: 'wm-wall' },
]

const toLatLng = (b: Bounds): L.LatLngBoundsExpression => b

/**
 * The world map, drawn with Leaflet from the GeoJSON in public/map. Leaflet owns the map element; React passes data
 * in through props and the effects below keep the Leaflet layers in step. Colours come from CSS (.wm-* in index.css)
 * so both themes apply.
 */
export const WorldMap: React.FC<WorldMapProps> = ({ layers, target, journey, selectedPlace, onSelectPlace, reducedMotion, className }) => {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const journeyLayer = useRef<L.LayerGroup | null>(null)
  const onSelect = useRef(onSelectPlace)
  const motion = useRef(!reducedMotion)

  useEffect(() => {
    onSelect.current = onSelectPlace
    motion.current = !reducedMotion
  })

  // Build the map and its fixed layers once.
  useEffect(() => {
    const el = container.current
    if (!el) return
    const m = L.map(el, {
      crs: L.CRS.Simple,
      minZoom: 1,
      maxZoom: 7,
      zoomSnap: 0.5,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 120,
      maxBounds: toLatLng(MAX_BOUNDS),
      maxBoundsViscosity: 0.8,
      attributionControl: false,
      zoomAnimation: motion.current,
      fadeAnimation: motion.current,
      markerZoomAnimation: motion.current,
      renderer: L.svg({ padding: 0.5 }),
    })
    map.current = m

    for (const { name, className: cls } of VECTOR_LAYERS) {
      L.geoJSON(layers[name], {
        interactive: false,
        coordsToLatLng: (c) => L.latLng(c[1], c[0]),
        style: (f) => ({ className: cn(cls, f?.properties?.type ? `${cls}-${String(f.properties.type)}` : '') }),
      }).addTo(m)
    }

    for (const label of labelsOf(layers)) {
      L.marker([label.y, label.x], {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: cn('wm-label', `wm-label-${label.type}`, minZoomClass(labelMinZoom(label))),
          html: `<span>${escapeHtml(label.name)}</span>`,
          iconSize: [0, 0],
        }),
      }).addTo(m)
    }

    const placeMarkers = markers.current
    for (const place of placesOf(layers)) {
      const marker = L.marker([place.y, place.x], {
        keyboard: false,
        riseOnHover: true,
        icon: L.divIcon({
          className: cn('wm-place', `wm-kind-${place.kind}`, minZoomClass(placeDotZoom(place))),
          html: `<span class="wm-dot"></span><span class="wm-name ${minZoomClass(placeNameZoom(place))}">${escapeHtml(place.name)}</span>`,
          iconSize: [0, 0],
        }),
      })
      marker.on('click', () => onSelect.current(place.slug))
      marker.addTo(m)
      placeMarkers.set(place.slug, marker)
    }

    const applyZoom = () => {
      const zoom = m.getZoom()
      el.className = el.className
        .split(' ')
        .filter((c) => !c.startsWith('wm-at-'))
        .concat(zoomClasses(zoom))
        .join(' ')
    }
    m.on('zoomend', applyZoom)
    m.whenReady(applyZoom)

    const resize = new ResizeObserver(() => m.invalidateSize())
    resize.observe(el)

    return () => {
      resize.disconnect()
      placeMarkers.clear()
      m.remove()
      map.current = null
    }
  }, [layers])

  // Move to the target area or place.
  useEffect(() => {
    const m = map.current
    if (!m) return
    const animate = motion.current
    if ('bounds' in target) m.fitBounds(toLatLng(target.bounds), { animate, padding: [12, 12] })
    else {
      const zoom = m.getZoom() as number | undefined
      m.setView([target.point.y, target.point.x], zoom !== undefined && Number.isFinite(zoom) ? Math.max(zoom, 5) : 5, { animate })
    }
    // Only the key decides when to move, so re-renders with an equal target leave the reader's view alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.key])

  // Mark the selected place.
  useEffect(() => {
    const marker = selectedPlace ? markers.current.get(selectedPlace) : undefined
    const el = marker?.getElement()
    el?.classList.add('wm-selected')
    marker?.setZIndexOffset(1000)
    return () => {
      el?.classList.remove('wm-selected')
      marker?.setZIndexOffset(0)
    }
  }, [selectedPlace, layers])

  // Draw the chosen journey.
  useEffect(() => {
    const m = map.current
    journeyLayer.current?.remove()
    journeyLayer.current = null
    if (!m || !journey || journey.path.length === 0) return
    const group = L.layerGroup()
    if (journey.path.length > 1) L.polyline(journey.path, { className: 'wm-journey-line', interactive: false }).addTo(group)
    for (const stop of journey.stops) {
      const label = stop.numbers.join(', ')
      L.marker([stop.y, stop.x], {
        keyboard: false,
        interactive: false,
        zIndexOffset: 2000,
        icon: L.divIcon({ className: 'wm-stop', html: `<span>${escapeHtml(label)}</span>`, iconSize: [0, 0] }),
      }).addTo(group)
    }
    group.addTo(m)
    journeyLayer.current = group
  }, [journey, layers])

  return (
    <div
      ref={container}
      role="region"
      aria-label="Map of the known world. Use the arrow keys to move and plus or minus to zoom."
      className={cn('world-map', className)}
    />
  )
}
