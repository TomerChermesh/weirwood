import { SearchIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useDeferredValue, useMemo, useState } from 'react'
import type * as React from 'react'
import { useSearchParams } from 'react-router-dom'
import { SectionHeading } from '@/components/decor/Ornament'
import { HouseSigil } from '@/components/heraldry/HouseSigil'
import { PageContainer } from '@/components/lore/chips'
import { Button } from '@/components/ui/button'
import { Badge, Card, Input, Segmented } from '@/components/ui/misc'
import { SectionJumpBar, SectionedList } from '@/components/ui/sections'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useHouses, useRegions } from '@/hooks/use-lore'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { countThrough, limitSections } from '@/lib/arrange'
import { HOUSE_ARRANGEMENTS, type HouseArrangement, type HouseScope, arrangeHouses, filterHouses } from '@/lib/houses'
import { transitionName } from '@/lib/navigation'
import { errorMessage } from '@/utils/error'

const PAGE = 48

const SCOPES: { value: HouseScope; label: string }[] = [
  { value: 'great', label: 'Great' },
  { value: 'all', label: 'All' },
  { value: 'extinct', label: 'Extinct' },
]

export const HousesPage: React.FC = () => {
  useDocumentTitle('Houses')
  const reduced = usePrefersReducedMotion()
  const houses = useHouses()
  const regions = useRegions()
  const [params, setParams] = useSearchParams()
  const scope = (params.get('scope') as HouseScope | null) ?? 'all'
  const region = params.get('region') ?? ''
  const arrangement = (params.get('arrange') as HouseArrangement | null) ?? 'featured'
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const deferred = useDeferredValue(query)

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setLimit(PAGE)
  }

  const regionId = regions.data?.find((r) => r.slug === region)?.id ?? null
  const list = useMemo(() => filterHouses(houses.data ?? [], { scope, regionId, query: deferred }), [houses.data, scope, regionId, deferred])
  const regionName = new Map((regions.data ?? []).map((r) => [r.id, r.name]))
  const sections = useMemo(() => arrangeHouses(list, arrangement, regions.data ?? []), [list, arrangement, regions.data])
  const shown = useMemo(() => limitSections(sections, limit), [sections, limit])
  const sectioned = arrangement !== 'featured'

  return (
    <PageContainer>
      <SectionHeading
        as="h1"
        eyebrow="The noble houses"
        title="Houses of Westeros"
        description="Every banner of the Seven Kingdoms and beyond, with its words, seat and liege lord."
      />

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Segmented label="Which houses" value={scope} options={SCOPES} onChange={(v) => update('scope', v === 'all' ? '' : v)} />
        <Segmented label="Arrange" value={arrangement} options={HOUSE_ARRANGEMENTS} onChange={(v) => update('arrange', v === 'featured' ? '' : v)} />
        <label className="flex items-center gap-2">
          <span className="small-caps font-display text-sm text-muted-foreground">Region</span>
          <select
            value={region}
            onChange={(e) => update('region', e.target.value)}
            className="h-10 rounded-md border border-input bg-card/70 px-2 font-serif outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
          >
            <option value="">All regions</option>
            {(regions.data ?? []).map((r) => (
              <option key={r.id} value={r.slug}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search houses</span>
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE) }} placeholder="Name, words, sigil or seat…" className="ps-9" />
        </label>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {list.length} houses
        </p>
      </div>

      {houses.isError ? (
        <ErrorState className="mt-10" message={errorMessage(houses.error)} onRetry={() => void houses.refetch()} />
      ) : houses.isPending ? (
        <LoadingState variant="grid" className="mt-10" />
      ) : list.length === 0 ? (
        <EmptyState className="mt-10" title="No such house is recorded" message="Try another name or region." />
      ) : (
        <>
          {sectioned && <SectionJumpBar sections={sections} onJump={(key) => setLimit((l) => Math.max(l, countThrough(sections, key) + PAGE))} className="sticky top-16 z-20 mt-6 -mx-1 bg-background/85 py-2 backdrop-blur" />}
          <div className="mt-8" />
          <SectionedList
            sections={shown}
            showHeadings={sectioned}
            getKey={(h) => h.id}
            listClassName="mt-2 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            describe={arrangement === 'region' ? (sec) => regions.data?.find((r) => String(r.id) === sec.key)?.capital ?? null : undefined}
            renderItem={(h, i) => (
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: (i % 4) * 0.05 }}
                className="h-full"
              >
                <Link to={`/houses/${h.slug}`} className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                  <Card className="flex h-full gap-4 p-4 transition-transform group-hover:-translate-y-0.5">
                    <HouseSigil house={h} size="md" transitionName={transitionName('sigil', h.slug)} />
                    <div className="min-w-0">
                      <h3 className="text-lg leading-tight group-hover:text-primary" style={{ viewTransitionName: transitionName('house-name', h.slug) }}>
                        {h.name}
                      </h3>
                      {h.words && <p className="mt-1 text-sm italic">&ldquo;{h.words}&rdquo;</p>}
                      <p className="mt-1 text-sm text-muted-foreground">
                        {[h.seat, h.region_id && arrangement !== 'region' ? regionName.get(h.region_id) : null].filter(Boolean).join(' · ')}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {h.is_great && <Badge variant="gold">Great house</Badge>}
                        {h.is_royal && <Badge>Royal</Badge>}
                        {h.is_extinct && <Badge variant="muted">Extinct</Badge>}
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            )}
          />
          {list.length > limit && (
            <div className="mt-10 text-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
                Show more houses ({list.length - limit} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </PageContainer>
  )
}
