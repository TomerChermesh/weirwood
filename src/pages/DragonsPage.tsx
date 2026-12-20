import { motion } from 'motion/react'
import type * as React from 'react'
import { DragonGlyph } from '@/components/decor/DragonGlyph'
import { SectionHeading } from '@/components/decor/Ornament'
import { PageContainer } from '@/components/lore/chips'
import { Card } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useDragons } from '@/hooks/use-lore'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { transitionName } from '@/lib/navigation'
import { formatSpan } from '@/lib/years'
import { errorMessage } from '@/utils/error'

export const DragonsPage: React.FC = () => {
  useDocumentTitle('Dragons')
  const dragons = useDragons()
  const reduced = usePrefersReducedMotion()

  return (
    <PageContainer>
      <SectionHeading
        as="h1"
        eyebrow="Fire made flesh"
        title="The Dragons"
        description="From Balerion the Black Dread to Daenerys's three children — the great beasts of House Targaryen, in order of their hatching."
      />
      {dragons.isError ? (
        <ErrorState className="mt-10" message={errorMessage(dragons.error)} onRetry={() => void dragons.refetch()} />
      ) : dragons.isPending ? (
        <LoadingState variant="grid" className="mt-10" />
      ) : (
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dragons.data.map((d, i) => (
            <motion.li key={d.id} initial={reduced ? false : { opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
              <Link to={`/dragons/${d.slug}`} className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                <Card className="flex h-full items-center gap-4 p-5 transition-transform group-hover:-translate-y-0.5">
                  <DragonGlyph colours={d.colors} className="w-24 shrink-0" style={{ viewTransitionName: transitionName('dragon', d.slug) }} />
                  <div className="min-w-0">
                    <h2 className="text-xl group-hover:text-primary">{d.name}</h2>
                    <p className="text-sm text-muted-foreground">{formatSpan({ start: d.hatched_year, end: d.death_year })}</p>
                    {d.colors && <p className="mt-1 line-clamp-2 text-sm italic">{d.colors}</p>}
                  </div>
                </Card>
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </PageContainer>
  )
}
