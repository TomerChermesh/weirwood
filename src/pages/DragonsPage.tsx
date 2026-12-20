import { motion } from 'motion/react'
import { useMemo } from 'react'
import type * as React from 'react'
import { DragonGlyph } from '@/components/decor/DragonGlyph'
import { SectionHeading } from '@/components/decor/Ornament'
import { PageContainer } from '@/components/lore/chips'
import { Card, Segmented } from '@/components/ui/misc'
import { SectionedList } from '@/components/ui/sections'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useSearchParams } from 'react-router-dom'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useDragons } from '@/hooks/use-lore'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { transitionName } from '@/lib/navigation'
import { alphabetSections } from '@/lib/arrange'
import { formatSpan } from '@/lib/years'
import { errorMessage } from '@/utils/error'

export const DragonsPage: React.FC = () => {
  useDocumentTitle('Dragons')
  const dragons = useDragons()
  const reduced = usePrefersReducedMotion()
  const [params, setParams] = useSearchParams()
  const arrangement = params.get('arrange') === 'az' ? 'az' : 'hatched'
  const sections = useMemo(
    () => (arrangement === 'az' ? alphabetSections(dragons.data ?? []) : [{ key: 'all', label: 'All dragons', items: dragons.data ?? [] }]),
    [arrangement, dragons.data],
  )

  return (
    <PageContainer>
      <SectionHeading
        as="h1"
        eyebrow="Fire made flesh"
        title="The Dragons"
        description="From Balerion the Black Dread to Daenerys's three children — the great beasts of House Targaryen, in order of their hatching."
      />
      <div className="mt-10 flex justify-center">
        <Segmented
          label="Arrange"
          value={arrangement}
          options={[
            { value: 'hatched', label: 'By hatching' },
            { value: 'az', label: 'A–Z' },
          ]}
          onChange={(v) => setParams(v === 'az' ? { arrange: 'az' } : {}, { replace: true })}
        />
      </div>
      {dragons.isError ? (
        <ErrorState className="mt-10" message={errorMessage(dragons.error)} onRetry={() => void dragons.refetch()} />
      ) : dragons.isPending ? (
        <LoadingState variant="grid" className="mt-10" />
      ) : (
        <div className="mt-10">
          <SectionedList
            sections={sections}
            showHeadings={arrangement === 'az'}
            getKey={(d) => d.id}
            listClassName="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            renderItem={(d, i) => (
              <motion.div initial={reduced ? false : { opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }} className="h-full">
                <Link to={`/dragons/${d.slug}`} className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                  <Card className="flex h-full items-center gap-4 p-5 transition-transform group-hover:-translate-y-0.5">
                    <div className="shrink-0 rounded-full bg-[radial-gradient(closest-side,rgb(216_201_174/0.22),transparent)] p-1">
                      <DragonGlyph colours={d.colors} className="w-32" style={{ viewTransitionName: transitionName('dragon', d.slug) }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl group-hover:text-primary">{d.name}</h3>
                      <p className="text-sm text-muted-foreground">{formatSpan({ start: d.hatched_year, end: d.death_year })}</p>
                      <p className="mt-1 line-clamp-2 text-sm italic">{d.colors ?? 'Colours not described in the books'}</p>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            )}
          />
        </div>
      )}
    </PageContainer>
  )
}
