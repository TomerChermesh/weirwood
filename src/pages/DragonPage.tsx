import { ArrowLeftIcon } from 'lucide-react'
import type * as React from 'react'
import { useParams } from 'react-router-dom'
import { DragonGlyph } from '@/components/decor/DragonGlyph'
import { Ornament } from '@/components/decor/Ornament'
import { CanonBadge, CharacterChip, FactList, PageContainer, SourceList } from '@/components/lore/chips'
import { Card } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useDragon } from '@/hooks/use-lore'
import { transitionName } from '@/lib/navigation'
import { formatYear } from '@/lib/years'
import { errorMessage, isNotFound } from '@/utils/error'

export const DragonPage: React.FC = () => {
  const { slug = '' } = useParams()
  const dragon = useDragon(slug)
  useDocumentTitle(dragon.data?.name ?? 'Dragon')

  if (dragon.isPending) return <LoadingState className="min-h-[60vh]" />
  if (dragon.isError) {
    return (
      <PageContainer>
        <ErrorState
          title={isNotFound(dragon.error) ? 'No such dragon' : undefined}
          message={isNotFound(dragon.error) ? 'This dragon is not in the chronicle.' : errorMessage(dragon.error)}
          action={<Link to="/dragons" className="text-primary underline">Back to the dragons</Link>}
        />
      </PageContainer>
    )
  }
  const d = dragon.data

  return (
    <PageContainer className="max-w-4xl">
      <Link to="/dragons" direction="back" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeftIcon className="size-4" aria-hidden /> All dragons
      </Link>
      <header className="mt-6 text-center">
        <div className="mx-auto w-fit rounded-full bg-[radial-gradient(closest-side,rgb(216_201_174/0.22),transparent)] p-6">
          <DragonGlyph colours={d.colors} className="w-72" style={{ viewTransitionName: transitionName('dragon', d.slug) }} />
        </div>
        <CanonBadge canon={d.canon} className="mt-2" />
        <h1 className="mt-2 text-5xl">{d.name}</h1>
        {d.summary && <p className="mx-auto mt-3 max-w-2xl text-lg italic">{d.summary}</p>}
      </header>
      <Ornament className="my-10" />
      <div className="grid gap-10 md:grid-cols-2">
        <Card className="p-5">
          <FactList
            facts={[
              { label: 'Colours', value: d.colors ?? 'Not described in the books' },
              { label: 'Hatched', value: d.hatched_year !== null ? formatYear(d.hatched_year) : null },
              { label: 'Died', value: d.death_year !== null ? [formatYear(d.death_year), d.death_place].filter(Boolean).join(', ') : null },
            ]}
          />
        </Card>
        <section aria-label="Riders">
          <h2 className="mb-3 border-b border-gold/40 pb-2 text-2xl">Riders</h2>
          {d.riders.length ? (
            <ul className="space-y-1">
              {d.riders.map((r) => (
                <li key={r.character.id}>
                  <CharacterChip character={r.character} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground italic">This dragon was never ridden, or its rider is lost to history.</p>
          )}
        </section>
      </div>
      <SourceList className="mt-10" sources={d.sources} wikiUrl={d.wiki_url} />
    </PageContainer>
  )
}
