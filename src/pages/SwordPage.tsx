import { ArrowLeftIcon } from 'lucide-react'
import type * as React from 'react'
import { useParams } from 'react-router-dom'
import { Ornament } from '@/components/decor/Ornament'
import { SwordGlyph } from '@/components/decor/SwordGlyph'
import { CanonBadge, CharacterChip, FactList, HouseChip, PageContainer, SourceList } from '@/components/lore/chips'
import { Badge, Card } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useSword } from '@/hooks/use-lore'
import { transitionName } from '@/lib/navigation'
import { formatSpan } from '@/lib/years'
import { errorMessage, isNotFound } from '@/utils/error'

export const SwordPage: React.FC = () => {
  const { slug = '' } = useParams()
  const sword = useSword(slug)
  useDocumentTitle(sword.data?.name ?? 'Sword')

  if (sword.isPending) return <LoadingState className="min-h-[60vh]" />
  if (sword.isError) {
    return (
      <PageContainer>
        <ErrorState
          title={isNotFound(sword.error) ? 'No such blade' : undefined}
          message={isNotFound(sword.error) ? 'This sword is not in the armoury.' : errorMessage(sword.error)}
          action={<Link to="/swords" className="text-primary underline">Back to the swords</Link>}
        />
      </PageContainer>
    )
  }
  const s = sword.data

  return (
    <PageContainer className="max-w-4xl">
      <Link to="/swords" direction="back" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeftIcon className="size-4" aria-hidden /> All swords
      </Link>
      <header className="mt-6 text-center">
        <SwordGlyph slug={s.slug} valyrian={s.is_valyrian_steel} className="rounded-xl bg-[radial-gradient(closest-side,rgb(216_201_174/0.16),transparent)] mx-auto h-24 w-full max-w-2xl" style={{ viewTransitionName: transitionName('sword', s.slug) }} />
        <div className="mt-4 flex justify-center gap-2">
          {s.is_valyrian_steel ? <Badge variant="gold">Valyrian steel</Badge> : <Badge variant="muted">Not Valyrian steel</Badge>}
          <CanonBadge canon={s.canon} />
        </div>
        <h1 className="mt-3 text-5xl">{s.name}</h1>
        {s.summary && <p className="mx-auto mt-4 max-w-2xl text-lg">{s.summary}</p>}
      </header>
      <Ornament className="my-10" />
      <div className="grid gap-10 md:grid-cols-2">
        <Card className="p-5">
          <FactList
            facts={[
              { label: 'House', value: s.house && <HouseChip house={s.house} /> },
              { label: 'Forged from', value: s.reforgedFrom && <Link className="font-display font-semibold hover:text-primary" to={`/swords/${s.reforgedFrom.slug}`}>{s.reforgedFrom.name}</Link> },
              {
                label: 'Reforged into',
                value: s.reforgedInto.length ? (
                  <ul>
                    {s.reforgedInto.map((r) => (
                      <li key={r.id}>
                        <Link className="font-display font-semibold hover:text-primary" to={`/swords/${r.slug}`}>
                          {r.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null,
              },
            ]}
          />
        </Card>
        <section aria-label="Wielders">
          <h2 className="mb-3 border-b border-gold/40 pb-2 text-2xl">Wielders</h2>
          {s.wielders.length ? (
            <ol className="space-y-1">
              {s.wielders.map((w) => (
                <li key={w.character.id}>
                  <CharacterChip
                    character={w.character}
                    note={w.fromYear !== null || w.toYear !== null ? `Bore it ${formatSpan({ start: w.fromYear, end: w.toYear })}` : undefined}
                  />
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-muted-foreground italic">No wielder is recorded in the chronicle yet.</p>
          )}
        </section>
      </div>
      <SourceList className="mt-10" sources={s.sources} wikiUrl={s.wiki_url} />
    </PageContainer>
  )
}
