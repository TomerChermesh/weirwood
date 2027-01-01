import { ArrowLeftIcon, InfoIcon, MapIcon, TvIcon } from 'lucide-react'
import { useMemo } from 'react'
import type * as React from 'react'
import { useParams } from 'react-router-dom'
import { Portrait } from '@/components/characters/Portrait'
import { PortraitPainting } from '@/components/characters/PortraitPainting'
import { Ornament } from '@/components/decor/Ornament'
import { CanonBadge, CharacterChip, FactItems, FactList, HouseChip, PageContainer, SourceList } from '@/components/lore/chips'
import { HiddenNote } from '@/components/spoilers/HiddenNote'
import { SpoilerGuard } from '@/components/spoilers/SpoilerGuard'
import { EventCard } from '@/components/timeline/EventCard'
import { Badge, Card } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useCharacter, useHouses, useJourneys } from '@/hooks/use-lore'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { transitionName } from '@/lib/navigation'
import { sourceName } from '@/lib/sources'
import { deathFactLabel, fateBadge, isHidden, shieldedLifespan, visibleEvents } from '@/lib/spoilers'
import { formatYear } from '@/lib/years'
import type { CharacterSummary, HouseSummary } from '@/types/lore'
import { errorMessage, isNotFound } from '@/utils/error'

const joinFacts = (...parts: (string | null)[]): string | null => parts.filter(Boolean).join(', ') || null

const PeopleList: React.FC<{ title: string; people: (CharacterSummary | null)[]; notes?: (string | undefined)[] }> = ({ title, people, notes }) => {
  const shown = people.map((p, i) => ({ p, note: notes?.[i] })).filter((x): x is { p: CharacterSummary; note: string | undefined } => x.p !== null)
  if (!shown.length) return null
  return (
    <section aria-label={title}>
      <h3 className="small-caps mb-1 font-display text-sm text-muted-foreground">{title}</h3>
      <ul className="grid gap-0.5 sm:grid-cols-2">
        {shown.map(({ p, note }) => (
          <li key={p.id}>
            <CharacterChip character={p} note={note} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export const CharacterPage: React.FC = () => {
  const { slug = '' } = useParams()
  const character = useCharacter(slug)
  const journeys = useJourneys()
  const hasJourney = Boolean(journeys.data?.some((j) => j.character.slug === slug))
  const houses = useHouses()
  const { readUpTo } = useSpoilerShield()
  useDocumentTitle(character.data?.name ?? 'Character')
  const houseById = useMemo(() => new Map<number, HouseSummary>((houses.data ?? []).map((h) => [h.id, h])), [houses.data])

  if (character.isPending) return <LoadingState className="min-h-[60vh]" />
  if (character.isError) {
    return (
      <PageContainer>
        <ErrorState
          title={isNotFound(character.error) ? 'Character not found' : undefined}
          message={isNotFound(character.error) ? 'This address doesn\'t match any character. Check the spelling, or browse the list.' : errorMessage(character.error)}
          onRetry={isNotFound(character.error) ? undefined : () => void character.refetch()}
          action={<Link to="/characters" className="text-primary underline">Back to characters</Link>}
        />
      </PageContainer>
    )
  }

  const c = character.data
  const lifespan = shieldedLifespan(c, readUpTo)
  const events = visibleEvents(c.events, readUpTo)

  return (
    <PageContainer>
      <Link to="/characters" direction="back" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeftIcon className="size-4" aria-hidden /> All characters
      </Link>

      <header className="mt-6 flex flex-col items-center gap-8 text-center sm:flex-row sm:items-end sm:text-start">
        <Portrait character={c} size="lg" transitionName={transitionName('portrait', c.slug)} />
        <div className="min-w-0">
          <div className="flex flex-wrap justify-center gap-1.5 sm:justify-start">
            {c.is_pov && <Badge variant="gold">Point-of-view character</Badge>}
            {c.is_westeros_monarch && <Badge>Monarch of the Seven Kingdoms</Badge>}
            {c.is_local_monarch && <Badge>King or queen</Badge>}
            {c.is_bastard && <Badge variant="muted">Bastard born</Badge>}
            {fateBadge(c) && !isHidden(c.death_revealed_in, readUpTo) && <Badge variant="muted">{fateBadge(c)}</Badge>}
            <CanonBadge canon={c.canon} />
          </div>
          <h1 className="mt-3 text-4xl sm:text-5xl" style={{ viewTransitionName: transitionName('character-name', c.slug) }}>
            {c.name}
          </h1>
          {c.aliases.length > 0 && !isHidden(c.story_until, readUpTo) && <p className="mt-2 text-lg text-muted-foreground italic">{c.aliases.slice(0, 4).join(' · ')}</p>}
          <p className="mt-2 font-display text-primary">{lifespan}</p>
          {c.house && <HouseChip house={c.house} className="mt-3" />}
        </div>
      </header>

      <Ornament className="my-10" />

      <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-10">
          {c.summary && (
            <SpoilerGuard revealedIn={c.story_until} what="summary">
              <p className="drop-cap text-lg">{c.summary}</p>
            </SpoilerGuard>
          )}
          {c.notes && (
            <p className="flex gap-2 rounded-lg border border-gold/50 bg-accent/40 p-4 text-sm">
              <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              {c.notes}
            </p>
          )}

          <section aria-label="Family" className="space-y-6">
            <h2 className="border-b border-gold/40 pb-2 text-2xl">Family</h2>
            <PeopleList title="Parents" people={[c.father, c.mother]} />
            <PeopleList
              title="Spouses"
              people={c.spouses.map((s) => s.spouse)}
              notes={c.spouses.map((s) => (s.year ? `Wed ${s.year} AC` : undefined))}
            />
            <PeopleList title="Siblings" people={c.siblings} />
            <PeopleList title="Children" people={c.children} />
            {!c.father && !c.mother && !c.spouses.length && !c.siblings.length && !c.children.length && (
              <p className="text-muted-foreground italic">No family is recorded.</p>
            )}
          </section>

          {c.events.length > 0 && (
            <section aria-label="Events">
              <h2 className="mb-4 border-b border-gold/40 pb-2 text-2xl">Events</h2>
              <HiddenNote count={events.hidden} noun="event" className="mb-4" />
              <ol className="space-y-5">
                {events.shown.map((e) => (
                  <li key={e.id}>
                    <EventCard event={e} houses={houseById} />
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="space-y-8">
          <PortraitPainting name={c.name} portraitUrl={c.portrait_url} />
          <Card className="p-5">
            <FactList
              facts={[
                { label: 'Born', value: joinFacts(c.birth_year !== null ? formatYear(c.birth_year, c.birth_year_approx) : null, c.birth_place) },
                {
                  label: deathFactLabel(c),
                  value:
                    c.death_year !== null || c.death_place ? (
                      <SpoilerGuard revealedIn={c.death_revealed_in} what="date of death" compact>
                        {joinFacts(c.death_year !== null ? formatYear(c.death_year, c.death_year_approx) : null, c.death_place)}
                        {c.fate_note && <span className="mt-1 block text-sm text-muted-foreground">{c.fate_note}</span>}
                      </SpoilerGuard>
                    ) : null,
                },
                { label: 'Culture', value: c.culture },
                {
                  label: 'Titles',
                  value: c.titles.length ? (
                    <SpoilerGuard revealedIn={c.story_until} what="titles" compact>
                      <FactItems items={c.titles} />
                    </SpoilerGuard>
                  ) : null,
                },
                {
                  label: 'TV-only titles',
                  value: c.tv_only_titles.length ? (
                    <SpoilerGuard revealedIn={c.story_until} what="TV-only titles" compact>
                      <ul className="space-y-0.5 text-muted-foreground">
                        {c.tv_only_titles.map((t) => (
                          <li key={t} className="flex items-start gap-1.5">
                            <TvIcon className="mt-1 size-3.5 shrink-0" aria-label="TV only" />
                            {t}
                          </li>
                        ))}
                      </ul>
                    </SpoilerGuard>
                  ) : null,
                },
                { label: 'Blade', value: c.sword && <Link to={`/swords/${c.sword.slug}`} className="font-display font-semibold hover:text-primary">{c.sword.name}</Link> },
                {
                  label: 'Dragons',
                  value: c.dragons.length ? (
                    <FactItems
                      items={c.dragons.map((d) => (
                        <Link key={d.id} to={`/dragons/${d.slug}`} className="font-display font-semibold hover:text-primary">
                          {d.name}
                        </Link>
                      ))}
                    />
                  ) : null,
                },
                { label: 'Allegiances', value: c.allegiances.length > 1 ? <FactItems items={c.allegiances} /> : null },
                { label: 'Appears in', value: c.book_appearances.length ? <FactItems items={c.book_appearances.map(sourceName)} /> : null },
              ]}
            />
          </Card>
          {hasJourney && (
            <Link
              to={`/map?journey=${c.slug}`}
              className="flex items-center gap-2 font-display text-sm font-semibold text-ink hover:text-primary focus-visible:underline focus-visible:outline-none"
            >
              <MapIcon className="size-4 text-gold" aria-hidden />
              Follow {c.name.split(' ')[0]}&rsquo;s journey on the map
            </Link>
          )}
          <SourceList sources={c.sources} wikiUrl={c.wiki_url} />
        </aside>
      </div>
    </PageContainer>
  )
}
