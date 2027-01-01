import { SearchIcon } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import type * as React from 'react'
import { SectionHeading } from '@/components/decor/Ornament'
import { PageContainer } from '@/components/lore/chips'
import { HiddenNote } from '@/components/spoilers/HiddenNote'
import { EventCard } from '@/components/timeline/EventCard'
import { EraNav } from '@/components/timeline/EraRail'
import { Input, Segmented, Select } from '@/components/ui/misc'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states'
import { useActiveSection } from '@/hooks/use-active-section'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useEras, useEvents, useHouses } from '@/hooks/use-lore'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { visibleEvents } from '@/lib/spoilers'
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

  const { readUpTo } = useSpoilerShield()
  const shielded = useMemo(() => visibleEvents(events.data ?? [], readUpTo), [events.data, readUpTo])
  const filtered = useMemo(
    () => filterEvents(shielded.shown, { depth, query: deferredQuery, houseId }),
    [shielded.shown, depth, deferredQuery, houseId],
  )
  const grouped = useMemo(() => groupEventsByEra(filtered, eras.data ?? []), [filtered, eras.data])
  const shownEras = useMemo(() => grouped.map((g) => g.era), [grouped])
  const { active, pin } = useActiveSection(useMemo(() => shownEras.map((e) => e.slug), [shownEras]))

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
        title="Timeline"
        description={
          <>
            From the coming of the First Men to the War of the Five Kings.
            <span className="block">Years are counted from Aegon&rsquo;s Conquest: BC before it, AC after.</span>
          </>
        }
      />

      <div data-sticky-bar className="z-30 lg:sticky lg:top-[calc(4rem+env(safe-area-inset-top))] -mx-4 mt-10 border-y border-gold/30 bg-background/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Detail" value={depth} options={DEPTH_OPTIONS} onChange={setDepth} />
          <label className="relative min-w-48 flex-1">
            <span className="sr-only">Search events</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search battles, places, people…" className="ps-9" />
          </label>
          <label className="flex items-center gap-2">
            <span className="small-caps font-display text-sm text-muted-foreground">House</span>
            <Select
              value={houseSlug}
              onChange={(e) => setHouseSlug(e.target.value)}
            >
              <option value="">All houses</option>
              {greatHouses.map((h) => (
                <option key={h.id} value={h.slug}>
                  {h.name}
                </option>
              ))}
            </Select>
          </label>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {filtered.length} events
          </p>
        </div>
        <HiddenNote count={shielded.hidden} noun="event" className="mt-3" />
      </div>
      {shownEras.length > 1 && (
        <div
          data-sticky-bar
          className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-30 -mx-4 border-b border-gold/30 bg-background/90 py-2 backdrop-blur lg:hidden"
        >
          <EraNav variant="strip" eras={shownEras} active={active} onJump={pin} />
        </div>
      )}

      {eras.isPending || events.isPending ? (
        <LoadingState className="mt-10" />
      ) : grouped.length === 0 ? (
        <EmptyState className="mt-10" title="No events match" message="Try a shorter search or another house, or choose Everything." />
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[13rem_1fr]">
          <EraNav variant="rail" eras={shownEras} active={active} onJump={pin} />
          <div>
            {grouped.map(({ era, events: list }) => (
              <section key={era.id} id={era.slug} tabIndex={-1} aria-labelledby={`era-${era.id}`} className="scroll-mt-48 outline-none">
                <header className="-mx-3 mb-6 rounded-lg border-b border-gold/40 px-3 pt-2 pb-3">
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
