import { SearchIcon } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import type * as React from 'react'
import { SectionHeading } from '@/components/decor/Ornament'
import { PageContainer } from '@/components/lore/chips'
import { EventCard } from '@/components/timeline/EventCard'
import { EraRail } from '@/components/timeline/EraRail'
import { Input, Segmented } from '@/components/ui/misc'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useEras, useEvents, useHouses } from '@/hooks/use-lore'
import { groupEventsByEra, type TimelineDepth, filterEvents } from '@/lib/timeline'
import { formatSpan } from '@/lib/years'
import type { HouseSummary } from '@/types/lore'
import { errorMessage } from '@/utils/error'

const DEPTH_OPTIONS: { value: TimelineDepth; label: string }[] = [
  { value: 'landmarks', label: 'Landmarks' },
  { value: 'major', label: 'Major' },
  { value: 'all', label: 'Everything' },
]

export const TimelinePage: React.FC = () => {
  useDocumentTitle('Timeline')
  const eras = useEras()
  const events = useEvents()
  const houses = useHouses()
  const [depth, setDepth] = useState<TimelineDepth>('major')
  const [query, setQuery] = useState('')
  const [houseSlug, setHouseSlug] = useState('')
  const deferredQuery = useDeferredValue(query)

  const houseById = useMemo(() => new Map<number, HouseSummary>((houses.data ?? []).map((h) => [h.id, h])), [houses.data])
  const houseId = houses.data?.find((h) => h.slug === houseSlug)?.id ?? null

  const filtered = useMemo(
    () => filterEvents(events.data ?? [], { depth, query: deferredQuery, houseId }),
    [events.data, depth, deferredQuery, houseId],
  )
  const grouped = useMemo(() => groupEventsByEra(filtered, eras.data ?? []), [filtered, eras.data])

  if (eras.isError || events.isError) {
    return (
      <PageContainer>
        <ErrorState message={errorMessage(eras.error ?? events.error)} onRetry={() => void Promise.all([eras.refetch(), events.refetch()])} />
      </PageContainer>
    )
  }

  const greatHouses = (houses.data ?? []).filter((h) => h.is_great)

  return (
    <PageContainer>
      <SectionHeading
        as="h1"
        eyebrow="The chronicle"
        title="Timeline of the Known World"
        description="From the coming of the First Men to the War of the Five Kings. Years are counted from Aegon's Conquest: BC before it, AC after."
      />

      <div className="sticky top-16 z-30 -mx-4 mt-10 border-y border-gold/30 bg-background/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Detail" value={depth} options={DEPTH_OPTIONS} onChange={setDepth} />
          <label className="relative min-w-48 flex-1">
            <span className="sr-only">Search events</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search battles, places, people…" className="ps-9" />
          </label>
          <label className="flex items-center gap-2">
            <span className="small-caps font-display text-sm text-muted-foreground">House</span>
            <select
              value={houseSlug}
              onChange={(e) => setHouseSlug(e.target.value)}
              className="h-10 rounded-md border border-input bg-card/70 px-2 font-serif outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
            >
              <option value="">All houses</option>
              {greatHouses.map((h) => (
                <option key={h.id} value={h.slug}>
                  {h.name}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {filtered.length} events
          </p>
        </div>
      </div>

      {eras.isPending || events.isPending ? (
        <LoadingState className="mt-10" />
      ) : grouped.length === 0 ? (
        <EmptyState className="mt-10" title="The maesters have no record of that" message="Try a broader search, or show everything." />
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[13rem_1fr]">
          <EraRail eras={grouped.map((g) => g.era)} />
          <div>
            {grouped.map(({ era, events: list }) => (
              <section key={era.id} id={era.slug} aria-labelledby={`era-${era.id}`} className="scroll-mt-36">
                <header className="mb-6 border-b border-gold/40 pb-3">
                  <p className="font-display text-xs font-semibold tracking-widest text-primary uppercase">
                    {formatSpan({ start: era.start_year, end: era.end_year }, (era.start_year ?? 0) < -2000)}
                  </p>
                  <h2 id={`era-${era.id}`} className="text-3xl">
                    {era.name}
                  </h2>
                  {era.summary && <p className="mt-2 max-w-3xl text-muted-foreground italic">{era.summary}</p>}
                </header>
                <ol className="relative mb-16 space-y-6 border-s-2 border-gold/40 ps-6 sm:ps-8">
                  {list.map((event, i) => (
                    <li key={event.id} className="relative">
                      <span
                        className={
                          event.importance === 1
                            ? 'absolute -start-[2.05rem] top-6 size-4 rounded-full border-2 border-gold bg-primary sm:-start-[2.55rem]'
                            : 'absolute -start-[1.95rem] top-6 size-3 rounded-full border-2 border-gold bg-card sm:-start-[2.45rem]'
                        }
                        aria-hidden
                      />
                      <EventCard event={event} houses={houseById} side={i % 2 ? 'start' : 'end'} />
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      )}
    </PageContainer>
  )
}
