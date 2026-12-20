import { SearchIcon } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import type * as React from 'react'
import { useSearchParams } from 'react-router-dom'
import { Portrait } from '@/components/characters/Portrait'
import { SectionHeading } from '@/components/decor/Ornament'
import { HouseSigil } from '@/components/heraldry/HouseSigil'
import { CanonBadge, PageContainer } from '@/components/lore/chips'
import { Button } from '@/components/ui/button'
import { Badge, Card, Input, Segmented } from '@/components/ui/misc'
import { SectionJumpBar, SectionedList } from '@/components/ui/sections'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useCharacters, useEras, useHouses } from '@/hooks/use-lore'
import { countThrough, limitSections } from '@/lib/arrange'
import { CHARACTER_ARRANGEMENTS, type CharacterArrangement, type CharacterScope, arrangeCharacters, filterCharacters } from '@/lib/characters'
import { transitionName } from '@/lib/navigation'
import { lifespanLabel } from '@/lib/years'
import type { HouseSummary } from '@/types/lore'
import { errorMessage } from '@/utils/error'

const PAGE = 60

const SCOPES: { value: CharacterScope; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pov', label: 'Point of view' },
  { value: 'monarchs', label: 'Monarchs' },
]

export const CharactersPage: React.FC = () => {
  useDocumentTitle('Characters')
  const characters = useCharacters()
  const houses = useHouses()
  const [params, setParams] = useSearchParams()
  const scope = (params.get('scope') as CharacterScope | null) ?? 'all'
  const houseSlug = params.get('house') ?? ''
  const arrangement = (params.get('arrange') as CharacterArrangement | null) ?? 'featured'
  const eras = useEras()
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const deferred = useDeferredValue(query)

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setLimit(PAGE)
  }

  const houseById = useMemo(() => new Map<number, HouseSummary>((houses.data ?? []).map((h) => [h.id, h])), [houses.data])
  const houseId = houses.data?.find((h) => h.slug === houseSlug)?.id ?? null
  const list = useMemo(
    () => filterCharacters(characters.data ?? [], { scope, houseId, query: deferred }),
    [characters.data, scope, houseId, deferred],
  )
  const sections = useMemo(
    () => arrangeCharacters(list, arrangement, { eras: eras.data ?? [], houses: houses.data ?? [] }),
    [list, arrangement, eras.data, houses.data],
  )
  const shown = useMemo(() => limitSections(sections, limit), [sections, limit])
  const sectioned = arrangement !== 'featured'
  const houseOptions = useMemo(() => {
    const used = new Set((characters.data ?? []).map((c) => c.house_id))
    return (houses.data ?? []).filter((h) => used.has(h.id)).sort((a, b) => Number(b.is_great) - Number(a.is_great) || a.name.localeCompare(b.name))
  }, [characters.data, houses.data])

  return (
    <PageContainer>
      <SectionHeading
        as="h1"
        eyebrow="The dramatis personae"
        title="Characters"
        description="Kings and queens, knights and maesters, bastards and broken things — with their dates as the books record them."
      />

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Segmented label="Which characters" value={scope} options={SCOPES} onChange={(v) => set('scope', v === 'all' ? '' : v)} />
        <Segmented label="Arrange" value={arrangement} options={CHARACTER_ARRANGEMENTS} onChange={(v) => set('arrange', v === 'featured' ? '' : v)} />
        <label className="flex items-center gap-2">
          <span className="small-caps font-display text-sm text-muted-foreground">House</span>
          <select
            value={houseSlug}
            onChange={(e) => set('house', e.target.value)}
            className="h-10 max-w-56 rounded-md border border-input bg-card/70 px-2 font-serif outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
          >
            <option value="">All houses</option>
            {houseOptions.map((h) => (
              <option key={h.id} value={h.slug}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search characters</span>
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE) }} placeholder="Name or title…" className="ps-9" />
        </label>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {list.length} characters
        </p>
      </div>

      {characters.isError ? (
        <ErrorState className="mt-10" message={errorMessage(characters.error)} onRetry={() => void characters.refetch()} />
      ) : characters.isPending ? (
        <LoadingState variant="grid" className="mt-10" />
      ) : list.length === 0 ? (
        <EmptyState className="mt-10" title="No one by that name" message="Perhaps they were only ever a rumour in a tavern." />
      ) : (
        <>
          {sectioned && (
            <SectionJumpBar
              onJump={(key) => setLimit((l) => Math.max(l, countThrough(sections, key) + PAGE))}
              sections={sections}
              className={arrangement === 'house' ? 'mt-6 max-h-28 overflow-y-auto' : 'sticky top-16 z-20 mt-6 -mx-1 bg-background/85 py-2 backdrop-blur'}
            />
          )}
          <div className="mt-8" />
          <SectionedList
            sections={shown}
            showHeadings={sectioned}
            getKey={(c) => c.id}
            listClassName="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            renderItem={(c) => {
              const house = c.house_id ? houseById.get(c.house_id) : undefined
              return (
                <Link to={`/characters/${c.slug}`} className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                  <Card className="flex h-full items-center gap-4 p-4 transition-transform group-hover:-translate-y-0.5">
                    <Portrait character={c} size="md" className="w-16" transitionName={transitionName('portrait', c.slug)} />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg leading-tight group-hover:text-primary" style={{ viewTransitionName: transitionName('character-name', c.slug) }}>
                        {c.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {lifespanLabel(c.birth_year, c.death_year, { birthApprox: c.birth_year_approx, deathApprox: c.death_year_approx })}
                      </p>
                      {c.titles[0] && <p className="mt-0.5 text-sm italic">{c.titles[0]}</p>}
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {c.is_pov && <Badge variant="gold">POV</Badge>}
                        {c.is_westeros_monarch && <Badge>Monarch</Badge>}
                        <CanonBadge canon={c.canon} />
                      </div>
                    </div>
                    {house && arrangement !== 'house' && <HouseSigil house={house} size="sm" className="w-9 self-start" />}
                  </Card>
                </Link>
              )
            }}
          />
          {list.length > limit && (
            <div className="mt-10 text-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
                Show more ({list.length - limit} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </PageContainer>
  )
}
