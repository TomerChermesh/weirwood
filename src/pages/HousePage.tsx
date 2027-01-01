import { ArrowLeftIcon } from 'lucide-react'
import { useMemo } from 'react'
import type * as React from 'react'
import { useParams } from 'react-router-dom'
import { Ornament } from '@/components/decor/Ornament'
import { HouseBanner } from '@/components/heraldry/HouseBanner'
import { BloodlineExplorer } from '@/components/houses/Bloodline'
import { FamilyTree } from '@/components/houses/FamilyTree'
import { CharacterChip, FactItems, FactList, HouseChip, PageContainer, SourceList } from '@/components/lore/chips'
import { HiddenNote } from '@/components/spoilers/HiddenNote'
import { SpoilerGuard } from '@/components/spoilers/SpoilerGuard'
import { EventCard } from '@/components/timeline/EventCard'
import { Badge, Card } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useHouse, useHouses } from '@/hooks/use-lore'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { buildFamilyTrees } from '@/lib/family-tree'
import { transitionName } from '@/lib/navigation'
import { visibleEvents } from '@/lib/spoilers'
import type { HouseSummary } from '@/types/lore'
import { errorMessage, isNotFound } from '@/utils/error'

const Section: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <section className={className} aria-label={title}>
    <h2 className="mb-4 border-b border-gold/40 pb-2 text-2xl">{title}</h2>
    {children}
  </section>
)

export const HousePage: React.FC = () => {
  const { slug = '' } = useParams()
  const house = useHouse(slug)
  const allHouses = useHouses()
  const { readUpTo } = useSpoilerShield()
  useDocumentTitle(house.data?.name ?? 'House')

  const houseById = useMemo(() => new Map<number, HouseSummary>((allHouses.data ?? []).map((h) => [h.id, h])), [allHouses.data])
  const family = useMemo(() => buildFamilyTrees(house.data?.members ?? []), [house.data])

  if (house.isPending) return <LoadingState className="min-h-[60vh]" />
  if (house.isError) {
    return (
      <PageContainer>
        <ErrorState
          title={isNotFound(house.error) ? 'House not found' : undefined}
          message={isNotFound(house.error) ? 'This address doesn\'t match any house. Check the spelling, or browse the list.' : errorMessage(house.error)}
          onRetry={isNotFound(house.error) ? undefined : () => void house.refetch()}
          action={<Link to="/houses" className="text-primary underline">Back to the houses</Link>}
        />
      </PageContainer>
    )
  }

  const h = house.data
  const events = visibleEvents(h.events, readUpTo)

  return (
    <PageContainer>
      <Link to="/houses" direction="back" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeftIcon className="size-4" aria-hidden /> All houses
      </Link>

      <header className="mt-6 grid items-center gap-8 md:grid-cols-[auto_1fr]">
        <HouseBanner house={h} size="lg" className="mx-auto" transitionName={transitionName('sigil', h.slug)} />
        <div className="text-center md:text-start">
          <div className="flex flex-wrap justify-center gap-1.5 md:justify-start">
            {h.is_great && <Badge variant="gold">Great house</Badge>}
            {h.is_royal && <Badge>Royal house</Badge>}
            {h.is_extinct && <Badge variant="muted">Extinct</Badge>}
            {h.region && <Badge variant="muted">{h.region.name}</Badge>}
          </div>
          <h1 className="mt-3 text-4xl sm:text-5xl" style={{ viewTransitionName: transitionName('house-name', h.slug) }}>
            {h.name}
          </h1>
          {h.words && (
            <p className="mt-3 font-display text-2xl text-primary italic">
              &ldquo;{h.words}&rdquo;
              {h.words_are_unofficial && <span className="ms-2 align-middle font-serif text-sm text-muted-foreground not-italic">(motto, not official words)</span>}
            </p>
          )}
          {h.sigil && <p className="mt-3 text-lg text-muted-foreground italic">{h.sigil}</p>}
          {h.blazon && <p className="mt-1 text-sm text-muted-foreground">Blazon: {h.blazon}</p>}
        </div>
      </header>

      <Ornament className="my-12" />

      <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-12">
          {h.summary && (
            <SpoilerGuard revealedIn={h.story_until} what="house history">
              <p className="drop-cap text-lg">{h.summary}</p>
            </SpoilerGuard>
          )}

          {(family.trees.length > 0 || family.others.length > 0) && (
            <Section title={`Members (${h.members.length})`}>
              <BloodlineExplorer members={h.members} houseName={h.name} />
              <details className="group mt-8 rounded-lg border border-gold/30 bg-card/30 open:pb-4">
                <summary className="cursor-pointer list-none rounded-lg px-4 py-3 font-display text-ink marker:hidden hover:text-primary [&::-webkit-details-marker]:hidden focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">
                  <span className="me-2 inline-block transition-transform group-open:rotate-90" aria-hidden>›</span>
                  Every member of the house ({h.members.length})
                </summary>
                <div className="px-2 sm:px-4">
                  {family.trees.length > 0 && <FamilyTree trees={family.trees} morph={false} />}
                  {family.others.length > 0 && (
                    <>
                      {family.trees.length > 0 && <h3 className="mt-8 mb-2 text-lg text-muted-foreground">Others of the house</h3>}
                      <ul className="grid gap-1 sm:grid-cols-2">
                        {family.others.map((m) => (
                          <li key={m.id}>
                            <CharacterChip character={m} />
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </details>
            </Section>
          )}

          {h.events.length > 0 && (
            <Section title="Events">
              <HiddenNote count={events.hidden} noun="event" className="mb-4" />
              <ol className="space-y-5">
                {events.shown.map((e) => (
                  <li key={e.id}>
                    <EventCard event={e} houses={houseById} />
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </div>

        <aside className="space-y-8">
          <Card className="p-5">
            <FactList
              facts={[
                { label: 'Seat', value: h.seat },
                { label: 'Region', value: h.region?.name },
                { label: 'Liege lord', value: h.overlord && <HouseChip house={h.overlord} /> },
                { label: 'Cadet of', value: h.cadetOf && <HouseChip house={h.cadetOf} /> },
                { label: 'Religion', value: h.religion },
                { label: 'Founded', value: h.founded },
                { label: 'Ancestral weapon', value: h.ancestral_weapon },
                { label: 'Titles', value: h.titles.length ? <FactItems items={h.titles} /> : null },
                { label: 'Fate', value: h.notes },
              ]}
            />
          </Card>

          {h.swords.length > 0 && (
            <Section title="Blades">
              <ul className="space-y-1">
                {h.swords.map((s) => (
                  <li key={s.id}>
                    <Link to={`/swords/${s.slug}`} className="font-display font-semibold hover:text-primary">
                      {s.name}
                    </Link>
                    {s.is_valyrian_steel && <span className="ms-2 text-sm text-muted-foreground">Valyrian steel</span>}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {h.cadetBranches.length > 0 && (
            <Section title="Cadet branches">
              <ul className="space-y-1">
                {h.cadetBranches.map((c) => (
                  <li key={c.id}>
                    <HouseChip house={c} />
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {h.vassals.length > 0 && (
            <Section title={`Sworn houses (${h.vassals.length})`}>
              <ul className="max-h-96 space-y-1 overflow-y-auto pe-2">
                {h.vassals.map((v) => (
                  <li key={v.id}>
                    <HouseChip house={v} />
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <SourceList sources={h.sources} wikiUrl={h.wiki_url} />
          {h.sigil_image_url && (
            <p className="text-xs text-muted-foreground">
              Arms artwork from A Wiki of Ice and Fire, CC BY-SA 3.0. <Link to="/about#credits" className="underline">Credits</Link>
            </p>
          )}
        </aside>
      </div>
    </PageContainer>
  )
}
