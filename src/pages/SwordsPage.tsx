import { motion } from 'motion/react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type * as React from 'react'
import { SectionHeading } from '@/components/decor/Ornament'
import { SwordGlyph } from '@/components/decor/SwordGlyph'
import { CanonBadge, PageContainer } from '@/components/lore/chips'
import { Badge, Card, Segmented } from '@/components/ui/misc'
import { SectionedList } from '@/components/ui/sections'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useHouses, useSwords } from '@/hooks/use-lore'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { alphabetSections, byName, sectionBy } from '@/lib/arrange'
import { transitionName } from '@/lib/navigation'
import { errorMessage } from '@/utils/error'

export const SwordsPage: React.FC = () => {
  useDocumentTitle('Swords')
  const swords = useSwords()
  const reduced = usePrefersReducedMotion()
  const houses = useHouses()
  const [params, setParams] = useSearchParams()
  const arrangement = params.get('arrange') === 'house' ? 'house' : 'az'
  const sections = useMemo(() => {
    const list = swords.data ?? []
    if (arrangement === 'az') return alphabetSections(list)
    const name = new Map((houses.data ?? []).map((h) => [h.id, h.name]))
    return sectionBy(
      [...list].sort(byName()),
      (s) => (s.house_id === null ? 'none' : String(s.house_id)),
      (k) => name.get(Number(k)) ?? 'Legend & unknown',
      [...[...new Set(list.map((s) => s.house_id).filter((id): id is number => id !== null))]
        .sort((a, b) => (name.get(a) ?? '').localeCompare(name.get(b) ?? ''))
        .map(String), 'none'],
    )
  }, [arrangement, swords.data, houses.data])

  return (
    <PageContainer>
      <SectionHeading
        as="h1"
        eyebrow="Valyrian steel & storied blades"
        title="Swords of Legend"
        description="Fewer than three hundred Valyrian steel blades survive in Westeros. Each has a name, a house, and a history written in blood."
      />
      <div className="mt-10 flex justify-center">
        <Segmented
          label="Arrange"
          value={arrangement}
          options={[
            { value: 'az', label: 'A–Z' },
            { value: 'house', label: 'By house' },
          ]}
          onChange={(v) => setParams(v === 'house' ? { arrange: 'house' } : {}, { replace: true })}
        />
      </div>
      {swords.isError ? (
        <ErrorState className="mt-10" message={errorMessage(swords.error)} onRetry={() => void swords.refetch()} />
      ) : swords.isPending ? (
        <LoadingState variant="grid" className="mt-10" />
      ) : (
        <div className="mt-10">
          <SectionedList
            sections={sections}
            showHeadings
            getKey={(s) => s.id}
            listClassName="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            renderItem={(s, i) => (
              <motion.div initial={reduced ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }} className="h-full">
                <Link to={`/swords/${s.slug}`} className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                  <Card className="h-full p-5 transition-transform group-hover:-translate-y-0.5">
                    <SwordGlyph slug={s.slug} valyrian={s.is_valyrian_steel} className="rounded-xl bg-[radial-gradient(closest-side,rgb(216_201_174/0.16),transparent)] h-14 w-full" style={{ viewTransitionName: transitionName('sword', s.slug) }} />
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <h3 className="text-2xl group-hover:text-primary">{s.name}</h3>
                      {s.is_valyrian_steel ? <Badge variant="gold">Valyrian steel</Badge> : <Badge variant="muted">Castle-forged / other</Badge>}
                      <CanonBadge canon={s.canon} />
                    </div>
                    {s.summary && <p className="mt-2 line-clamp-4 text-muted-foreground">{s.summary}</p>}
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
