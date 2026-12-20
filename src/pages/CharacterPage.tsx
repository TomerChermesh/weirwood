import { ArrowLeftIcon, InfoIcon, TvIcon } from 'lucide-react'
import { useMemo } from 'react'
import type * as React from 'react'
import { useParams } from 'react-router-dom'
import { Portrait } from '@/components/characters/Portrait'
import { PortraitPainting } from '@/components/characters/PortraitPainting'
import { Ornament } from '@/components/decor/Ornament'
import { CanonBadge, CharacterChip, FactList, HouseChip, PageContainer, SourceList } from '@/components/lore/chips'
import { EventCard } from '@/components/timeline/EventCard'
import { Badge, Card } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useCharacter, useHouses } from '@/hooks/use-lore'
import { transitionName } from '@/lib/navigation'
import { sourceName } from '@/lib/sources'
import { formatYear, lifespanLabel } from '@/lib/years'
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
  const houses = useHouses()
  useDocumentTitle(character.data?.name ?? 'Character')
  const houseById = useMemo(() => new Map<number, HouseSummary>((houses.data ?? []).map((h) => [h.id, h])), [houses.data])

  if (character.isPending) return <LoadingState className="min-h-[60vh]" />
  if (character.isError) {
    return (
      <PageContainer>
        <ErrorState
          title={isNotFound(character.error) ? 'Unknown to the maesters' : undefined}
          message={isNotFound(character.error) ? 'No one of that name is recorded.' : errorMessage(character.error)}
          onRetry={isNotFound(character.error) ? undefined : () => void character.refetch()}
          action={<Link to="/characters" className="text-primary underline">Back to characters</Link>}
        />
      </PageContainer>
    )
  }

  const c = character.data
  const lifespan = lifespanLabel(c.birth_year, c.death_year, { birthApprox: c.birth_year_approx, deathApprox: c.death_year_approx })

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
            <CanonBadge canon={c.canon} />
          </div>
          <h1 className="mt-3 text-4xl sm:text-5xl" style={{ viewTransitionName: transitionName('character-name', c.slug) }}>
            {c.name}
          </h1>
          {c.aliases.length > 0 && <p className="mt-2 text-lg text-muted-foreground italic">{c.aliases.slice(0, 4).join(' · ')}</p>}
          <p className="mt-2 font-display text-primary">{lifespan}</p>
          {c.house && <HouseChip house={c.house} className="mt-3" />}
        </div>
      </header>

      <Ornament className="my-10" />

      <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-10">
          {c.summary && <p className="drop-cap text-lg">{c.summary}</p>}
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
              <p className="text-muted-foreground italic">No family is recorded in the chronicle yet.</p>
            )}
          </section>

          {c.events.length > 0 && (
            <section aria-label="In the chronicle">
              <h2 className="mb-4 border-b border-gold/40 pb-2 text-2xl">In the chronicle</h2>
              <ol className="space-y-5">
                {c.events.map((e) => (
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
                { label: 'Died', value: joinFacts(c.death_year !== null ? formatYear(c.death_year, c.death_year_approx) : null, c.death_place) },
                { label: 'Culture', value: c.culture },
                { label: 'Titles', value: c.titles.length ? <ul className="space-y-0.5">{c.titles.map((t) => <li key={t}>{t}</li>)}</ul> : null },
                {
                  label: 'TV-only titles',
                  value: c.tv_only_titles.length ? (
                    <ul className="space-y-0.5 text-muted-foreground">
                      {c.tv_only_titles.map((t) => (
                        <li key={t} className="flex items-start gap-1.5">
                          <TvIcon className="mt-1 size-3.5 shrink-0" aria-label="TV only" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  ) : null,
                },
                { label: 'Blade', value: c.sword && <Link to={`/swords/${c.sword.slug}`} className="font-display font-semibold hover:text-primary">{c.sword.name}</Link> },
                {
                  label: 'Dragons',
                  value: c.dragons.length ? (
                    <ul>
                      {c.dragons.map((d) => (
                        <li key={d.id}>
                          <Link to={`/dragons/${d.slug}`} className="font-display font-semibold hover:text-primary">
                            {d.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null,
                },
                { label: 'Allegiances', value: c.allegiances.length > 1 ? c.allegiances.join(', ') : null },
                { label: 'Appears in', value: c.book_appearances.length ? c.book_appearances.map(sourceName).join(', ') : null },
              ]}
            />
          </Card>
          <SourceList sources={c.sources} wikiUrl={c.wiki_url} />
        </aside>
      </div>
    </PageContainer>
  )
}
