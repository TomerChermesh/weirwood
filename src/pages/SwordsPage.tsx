import { motion } from 'motion/react'
import type * as React from 'react'
import { SectionHeading } from '@/components/decor/Ornament'
import { SwordGlyph } from '@/components/decor/SwordGlyph'
import { CanonBadge, PageContainer } from '@/components/lore/chips'
import { Badge, Card } from '@/components/ui/misc'
import { ErrorState, LoadingState } from '@/components/ui/states'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useSwords } from '@/hooks/use-lore'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { transitionName } from '@/lib/navigation'
import { errorMessage } from '@/utils/error'

export const SwordsPage: React.FC = () => {
  useDocumentTitle('Swords')
  const swords = useSwords()
  const reduced = usePrefersReducedMotion()

  return (
    <PageContainer>
      <SectionHeading
        as="h1"
        eyebrow="Valyrian steel & storied blades"
        title="Swords of Legend"
        description="Fewer than three hundred Valyrian steel blades survive in Westeros. Each has a name, a house, and a history written in blood."
      />
      {swords.isError ? (
        <ErrorState className="mt-10" message={errorMessage(swords.error)} onRetry={() => void swords.refetch()} />
      ) : swords.isPending ? (
        <LoadingState variant="grid" className="mt-10" />
      ) : (
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {swords.data.map((s, i) => (
            <motion.li key={s.id} initial={reduced ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
              <Link to={`/swords/${s.slug}`} className="group block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                <Card className="h-full p-5 transition-transform group-hover:-translate-y-0.5">
                  <SwordGlyph valyrian={s.is_valyrian_steel} className="h-10 w-full" style={{ viewTransitionName: transitionName('sword', s.slug) }} />
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl group-hover:text-primary">{s.name}</h2>
                    {s.is_valyrian_steel ? <Badge variant="gold">Valyrian steel</Badge> : <Badge variant="muted">Castle-forged / other</Badge>}
                    <CanonBadge canon={s.canon} />
                  </div>
                  {s.summary && <p className="mt-2 line-clamp-4 text-muted-foreground">{s.summary}</p>}
                </Card>
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </PageContainer>
  )
}
