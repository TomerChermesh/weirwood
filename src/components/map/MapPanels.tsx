import { MapPinIcon, XIcon } from 'lucide-react'
import type * as React from 'react'
import { HouseChip } from '@/components/lore/chips'
import { HiddenNote } from '@/components/spoilers/HiddenNote'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/misc'
import { Link } from '@/components/ui/link'
import { bookTitle } from '@/lib/spoilers'
import { KIND_LABELS, stepsByBook, type Place } from '@/lib/world-map'
import type { HouseSummary, Journey, JourneyStep } from '@/types/lore'

interface PlacePanelProps {
  place: Place
  houses: HouseSummary[]
  onClose: () => void
}

/** Details for the place picked on the map or in the search. */
export const PlacePanel: React.FC<PlacePanelProps> = ({ place, houses, onClose }) => {
  const seated = place.houses.map((slug) => houses.find((h) => h.slug === slug)).filter((h): h is HouseSummary => Boolean(h))
  return (
    <Card className="p-5" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl">{place.name}</h2>
          <p className="text-sm text-muted-foreground">
            {KIND_LABELS[place.kind] ?? 'Place'}
            {place.confirmed ? '' : ' · position not given in the books'}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label={`Close ${place.name}`}>
          <XIcon aria-hidden />
        </Button>
      </div>
      {seated.length > 0 ? (
        <div className="mt-4">
          <h3 className="font-display text-sm text-muted-foreground">Seat of</h3>
          <ul className="mt-1 space-y-1">
            {seated.map((h) => (
              <li key={h.slug}>
                <HouseChip house={h} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">No house on Weirwood has its seat here.</p>
      )}
    </Card>
  )
}

interface JourneyPanelProps {
  journey: Journey
  steps: JourneyStep[]
  hiddenCount: number
  onShowStep: (step: JourneyStep) => void
}

/** The chosen journey as a list, grouped by book. Each stop can be shown on the map. */
export const JourneyPanel: React.FC<JourneyPanelProps> = ({ journey, steps, hiddenCount, onShowStep }) => (
  <Card className="p-5">
    <h2 className="text-xl">
      <Link to={`/characters/${journey.character.slug}`} className="hover:text-primary focus-visible:underline focus-visible:outline-none">
        {journey.character.name}
      </Link>
    </h2>
    <p className="text-sm text-muted-foreground">
      {steps.length} {steps.length === 1 ? 'stop' : 'stops'} across the books, numbered in reading order.
    </p>
    <HiddenNote count={hiddenCount} noun="stop" className="mt-3" />
    {steps.length === 0 ? (
      <p className="mt-4 text-sm">This journey starts in a book you have not read yet.</p>
    ) : (
      <ol className="mt-4 space-y-5">
        {stepsByBook(steps).map((group) => (
          <li key={group.book}>
            <h3 className="font-display text-sm text-gold">{bookTitle(group.book)}</h3>
            <ol className="mt-2 space-y-2">
              {group.steps.map(({ step, number }) => (
                <li key={step.seq} className="flex gap-3">
                  <span
                    className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xs font-bold text-primary-foreground"
                    aria-hidden
                  >
                    {number}
                  </span>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onShowStep(step)}
                      className="inline-flex items-center gap-1 font-display text-sm font-semibold text-ink hover:text-primary focus-visible:underline focus-visible:outline-none"
                    >
                      <span className="sr-only">Stop {number}: </span>
                      {step.place_name}
                      <MapPinIcon className="size-3.5 text-muted-foreground" aria-hidden />
                      <span className="sr-only">, show on the map</span>
                    </button>
                    <p className="text-sm">{step.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    )}
  </Card>
)
