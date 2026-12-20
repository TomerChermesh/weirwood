import { ArrowRightIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo } from 'react'
import type * as React from 'react'
import { Ornament, SectionHeading } from '@/components/decor/Ornament'
import { HeroEmblem } from '@/components/decor/HeroEmblem'
import { HouseBanner } from '@/components/heraldry/HouseBanner'
import { PageContainer } from '@/components/lore/chips'
import { Button } from '@/components/ui/button'
import { Card, Skeleton } from '@/components/ui/misc'
import { Link } from '@/components/ui/link'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useCharacters, useEras, useEvents, useHouses } from '@/hooks/use-lore'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { transitionName } from '@/lib/navigation'
import { formatSpan } from '@/lib/years'

const GREAT_HOUSE_ORDER = ['stark', 'arryn', 'tully', 'greyjoy', 'lannister', 'tyrell', 'baratheon', 'martell', 'targaryen']

export const HomePage: React.FC = () => {
  useDocumentTitle('')
  const reduced = usePrefersReducedMotion()
  const houses = useHouses()
  const eras = useEras()
  const characters = useCharacters()
  const events = useEvents()

  const greatHouses = useMemo(
    () =>
      GREAT_HOUSE_ORDER.flatMap((slug) => houses.data?.find((h) => h.slug === slug) ?? []),
    [houses.data],
  )

  const stats = [
    { label: 'Houses', value: houses.data?.length, to: '/houses' },
    { label: 'Characters', value: characters.data?.length, to: '/characters' },
    { label: 'Chronicled events', value: events.data?.length, to: '/timeline' },
    { label: 'Ages of history', value: eras.data?.length, to: '/timeline' },
  ]

  return (
    <>
      <section className="relative overflow-hidden">
        <PageContainer className="grid items-center gap-10 py-12 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="brand-caps text-sm text-primary">A chronicle of ice and fire</p>
            <h1 className="mt-4" style={{ viewTransitionName: 'site-title' }}>
              <img
                src="/wordmark-640.webp"
                srcSet="/wordmark-640.webp 640w, /wordmark-1200.webp 1200w"
                sizes="(min-width: 1024px) 560px, 90vw"
                alt="Weirwood"
                width={640}
                height={126}
                className="wordmark h-auto w-full max-w-[560px]"
              />
            </h1>
            <p className="mt-5 max-w-xl text-xl text-muted-foreground">
              The heart trees remember everything. Walk twelve thousand years of Westeros — from the Dawn Age to the War of the
              Five Kings — through its great houses, its people, its dragons and its blades.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/timeline">
                  Enter the timeline <ArrowRightIcon aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/houses">Meet the houses</Link>
              </Button>
            </div>
          </motion.div>
          <div className="mx-auto w-full max-w-md">
            <HeroEmblem />
          </div>
        </PageContainer>
      </section>

      <section aria-label="The great houses" className="border-y border-gold/30 bg-card/30 py-14">
        <SectionHeading
          eyebrow="The great houses"
          title="Banners of the realm"
          description="The nine great houses whose quarrels shaped the realm from Aegon's Conquest to the War of the Five Kings."
        />
        <div className="mx-auto mt-10 flex max-w-7xl gap-6 overflow-x-auto px-6 pb-6 [scrollbar-width:thin] sm:justify-center sm:gap-8">
          {houses.isPending
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-60 w-28 shrink-0" />)
            : greatHouses.map((h, i) => (
                <Link key={h.id} to={`/houses/${h.slug}`} className="group shrink-0 rounded-lg text-center outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                  <HouseBanner house={h} delay={i * 0.4} transitionName={transitionName('sigil', h.slug)} />
                  <p className="mt-3 font-display text-sm font-semibold text-ink group-hover:text-primary">{h.name.replace('House ', '')}</p>
                  {h.words && <p className="max-w-32 text-xs text-muted-foreground italic">&ldquo;{h.words}&rdquo;</p>}
                </Link>
              ))}
        </div>
      </section>

      <PageContainer>
        <SectionHeading eyebrow="The ages" title="Twelve thousand years" description="Each age of the chronicle, from the first men to the last war." />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(eras.data ?? []).map((era, i) => (
            <motion.li
              key={era.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.08 }}
            >
              <Link to={`/timeline#${era.slug}`} className="block h-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                <Card className="h-full p-5 transition-transform hover:-translate-y-0.5">
                  <p className="font-display text-xs font-semibold tracking-widest text-primary uppercase">
                    {formatSpan({ start: era.start_year, end: era.end_year }, (era.start_year ?? 0) < -2000)}
                  </p>
                  <h3 className="mt-1 text-xl">{era.name}</h3>
                  <p className="mt-2 line-clamp-3 text-muted-foreground">{era.summary}</p>
                </Card>
              </Link>
            </motion.li>
          ))}
        </ol>

        <Ornament className="mt-16" />
        <dl className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-6 text-center sm:grid-cols-4">
          {stats.map((s) => (
            <Link key={s.label} to={s.to} className="rounded-lg p-2 outline-none hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring/50">
              <dt className="small-caps font-display text-sm text-muted-foreground">{s.label}</dt>
              <dd className="mt-1 font-decorative text-4xl text-ink">{s.value ?? '—'}</dd>
            </Link>
          ))}
        </dl>
      </PageContainer>
    </>
  )
}
