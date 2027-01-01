import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type * as React from 'react'
import { placesOf } from '@/api/map'
import { SectionHeading } from '@/components/decor/Ornament'
import { JourneyPanel, PlacePanel } from '@/components/map/MapPanels'
import { PlaceSearch } from '@/components/map/PlaceSearch'
import { WorldMap, type MapTarget } from '@/components/map/WorldMap'
import { PageContainer } from '@/components/lore/chips'
import { Card, Segmented, Select } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useHouses, useJourneys } from '@/hooks/use-lore'
import { useMapLayers } from '@/hooks/use-map-layers'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { boundsAround, journeyPath, journeyStops, MAP_VIEWS, parseView, viewBounds, visibleSteps, type MapView } from '@/lib/world-map'
import type { JourneyStep } from '@/types/lore'
import { errorMessage } from '@/utils/error'

export const MapPage: React.FC = () => {
  useDocumentTitle('Map')
  const layers = useMapLayers()
  const journeys = useJourneys()
  const houses = useHouses()
  const reduced = usePrefersReducedMotion()
  const { readUpTo } = useSpoilerShield()
  const [params, setParams] = useSearchParams()
  // A stop picked in the journey list; the counter moves the map again when the same stop is picked twice.
  const [focus, setFocus] = useState<{ step: JourneyStep; n: number } | null>(null)

  const view = parseView(params.get('view'))
  const journeySlug = params.get('journey') ?? ''
  const placeSlug = params.get('place')

  const places = useMemo(() => (layers.data ? placesOf(layers.data) : []), [layers.data])
  const place = places.find((p) => p.slug === placeSlug) ?? null
  const journey = journeys.data?.find((j) => j.character.slug === journeySlug) ?? null
  const steps = useMemo(() => (journey ? visibleSteps(journey.steps, readUpTo) : []), [journey, readUpTo])
  const drawn = useMemo(() => (journey ? { path: journeyPath(steps), stops: journeyStops(steps) } : null), [journey, steps])

  const target: MapTarget = useMemo(() => {
    if (focus) return { key: `step-${focus.n}`, point: focus.step }
    if (place) return { key: `place-${place.slug}`, point: place }
    const around = journey ? boundsAround(steps) : null
    if (journey && around) return { key: `journey-${journey.character.slug}-${steps.length}`, bounds: around }
    return { key: `view-${view}`, bounds: viewBounds(view) }
  }, [focus, place, journey, steps, view])

  const update = (changes: Record<string, string | null>) => {
    setFocus(null)
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(changes)) {
          if (v) next.set(k, v)
          else next.delete(k)
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return (
    <PageContainer className="max-w-[90rem]">
      <SectionHeading
        as="h1"
        title="Map"
        description="Westeros, Essos and the lands around them. Drag and zoom like any map, pick a place to see which houses sit there, or follow a character's journey through the books."
      />

      {layers.isPending ? (
        <LoadingState className="mt-10" label="Unrolling the map…" />
      ) : layers.isError ? (
        <ErrorState className="mt-10" message={errorMessage(layers.error)} onRetry={() => void layers.refetch()} />
      ) : (
        <>
          <div className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Segmented<MapView>
              label="Show"
              value={view}
              options={MAP_VIEWS.map(({ value, label }) => ({ value, label }))}
              onChange={(v) => update({ view: v === 'world' ? null : v, place: null, journey: null })}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <PlaceSearch places={places} onPick={(slug) => update({ place: slug })} />
              <label className="flex items-center gap-2">
                <span className="sr-only">Follow a journey</span>
                <Select
                  value={journeySlug}
                  onChange={(e) => update({ journey: e.target.value || null, place: null })}
                  wrapperClassName="w-full sm:w-64"
                  disabled={!journeys.data}
                >
                  <option value="">Follow a journey…</option>
                  {(journeys.data ?? []).map((j) => (
                    <option key={j.character.slug} value={j.character.slug}>
                      {j.character.name}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <WorldMap
              layers={layers.data}
              target={target}
              journey={drawn}
              selectedPlace={place?.slug ?? null}
              onSelectPlace={(slug) => update({ place: slug })}
              reducedMotion={reduced}
              className="h-[60vh] min-h-[380px] overflow-hidden sm:h-[72vh] sm:min-h-[480px] rounded-lg border border-border"
            />
            <div className="space-y-4 lg:max-h-[72vh] lg:overflow-y-auto">
              {place && <PlacePanel place={place} houses={houses.data ?? []} onClose={() => update({ place: null })} />}
              {journey ? (
                <JourneyPanel
                  journey={journey}
                  steps={steps}
                  hiddenCount={journey.steps.length - steps.length}
                  onShowStep={(step) => setFocus((f) => ({ step, n: (f?.n ?? 0) + 1 }))}
                />
              ) : (
                !place && (
                  <Card className="p-5 text-sm">
                    <h2 className="text-xl">How to use the map</h2>
                    <ul className="mt-3 list-disc space-y-1 ps-5">
                      <li>Zoom in to see towns and castles. Cities show from the start.</li>
                      <li>Pick a name on the map, or type it in Find a place, to see which houses are seated there.</li>
                      <li>Choose a character in Follow a journey to draw their route, book by book.</li>
                      <li>With the map selected, the arrow keys move it and plus and minus zoom.</li>
                    </ul>
                    {journeys.isError && <p className="mt-3 text-destructive">Journeys could not be loaded. Reload the page to try again.</p>}
                  </Card>
                )
              )}
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Coasts and islands from the Known World map by Abjiklam on A Wiki of Ice and Fire (
            <a className="underline hover:text-primary" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">
              CC BY-SA 3.0
            </a>
            ). Places, rivers, roads and regions from the speculative world map by cadaei, theMountainGoat and Tear (
            <a className="underline hover:text-primary" href="https://creativecommons.org/licenses/by-nc-sa/3.0/" target="_blank" rel="noopener noreferrer">
              CC BY-NC-SA 3.0
            </a>
            ), fitted to those coasts. The world and its places are the creation of George R. R. Martin. Positions are approximate; some are guesses where the books give none.
          </p>
        </>
      )}
    </PageContainer>
  )
}
