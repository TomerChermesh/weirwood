import { BookOpenIcon, ExternalLinkIcon, TvIcon } from 'lucide-react'
import type * as React from 'react'
import { Portrait } from '@/components/characters/Portrait'
import { HouseSigil } from '@/components/heraldry/HouseSigil'
import { Badge } from '@/components/ui/misc'
import { Link } from '@/components/ui/link'
import { CANON_DESCRIPTIONS, CANON_LABELS } from '@/constants/labels'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { transitionName } from '@/lib/navigation'
import { sourceName } from '@/lib/sources'
import { shieldedLifespan } from '@/lib/spoilers'
import type { CanonStatus, CharacterSummary, HouseSummary } from '@/types/lore'
import { cn } from '@/utils/cn'

export const PageContainer: React.FC<React.ComponentProps<'div'>> = ({ className, ...props }) => (
  <div className={cn('mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14', className)} {...props} />
)

export const HouseChip: React.FC<{ house: HouseSummary; className?: string }> = ({ house, className }) => (
  <Link
    to={`/houses/${house.slug}`}
    className={cn('inline-flex items-center gap-2 rounded-md py-1 pe-2 font-display text-sm font-semibold text-ink hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none', className)}
  >
    <HouseSigil house={house} size="sm" />
    {house.name}
  </Link>
)

export interface CharacterChipProps {
  character: CharacterSummary
  note?: string
  className?: string
  /** Name the portrait for a shared-element transition. Only where each character appears once on the page. */
  morph?: boolean
}

export const CharacterChip: React.FC<CharacterChipProps> = ({ character, note, className, morph = false }) => {
  const { readUpTo } = useSpoilerShield()
  return (
    <Link
      to={`/characters/${character.slug}`}
      className={cn(
        'group flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
        className,
      )}
    >
      <Portrait character={character} size="sm" transitionName={morph ? transitionName('portrait', character.slug) : undefined} />
      <span className="min-w-0">
        <span className="block font-display font-semibold text-ink group-hover:text-primary">{character.name}</span>
        <span className="block text-sm text-muted-foreground">
          {note ?? shieldedLifespan(character, readUpTo)}
        </span>
      </span>
    </Link>
  )
}

export const CanonBadge: React.FC<{ canon: CanonStatus; className?: string }> = ({ canon, className }) => {
  if (canon === 'books') return null
  return (
    <Badge variant="warning" title={CANON_DESCRIPTIONS[canon]} className={className}>
      {canon === 'tv_only' ? <TvIcon aria-hidden /> : null}
      {CANON_LABELS[canon]}
    </Badge>
  )
}

export interface Fact {
  label: string
  value: React.ReactNode
}

/** Several values for one fact, one per line, each marked with a small gold lozenge so they read as separate items. */
export const FactItems: React.FC<{ items: React.ReactNode[]; className?: string }> = ({ items, className }) => (
  <ul className={cn('space-y-1', className)}>
    {items.map((item, i) => (
      <li key={i} className="relative ps-4 before:absolute before:start-0.5 before:top-[0.62em] before:size-1.5 before:rotate-45 before:bg-gold/80">
        {item}
      </li>
    ))}
  </ul>
)

export const FactList: React.FC<{ facts: Fact[]; className?: string }> = ({ facts, className }) => {
  const shown = facts.filter((f) => f.value !== null && f.value !== undefined && f.value !== '' && !(Array.isArray(f.value) && f.value.length === 0))
  if (!shown.length) return null
  return (
    <dl className={cn('divide-y divide-border/70', className)}>
      {shown.map((f) => (
        <div key={f.label} className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5 sm:grid-cols-[10rem_1fr]">
          <dt className="small-caps font-display text-sm text-muted-foreground">{f.label}</dt>
          <dd className="min-w-0">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}


export const SourceList: React.FC<{ sources: string[]; wikiUrl?: string | null; className?: string }> = ({ sources, wikiUrl, className }) => {
  if (!sources.length && !wikiUrl) return null
  return (
    <aside className={cn('rounded-lg border border-dashed border-gold/50 p-4 text-sm', className)} aria-label="Sources">
      <p className="small-caps mb-2 flex items-center gap-2 font-display text-muted-foreground">
        <BookOpenIcon className="size-4" aria-hidden /> Sources
      </p>
      {sources.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {sources.map((s) => (
            <li key={s}>
              <Badge variant="muted" className="h-auto max-w-full py-1 text-start font-serif text-xs leading-snug tracking-normal whitespace-normal normal-case">
                {sourceName(s)}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {wikiUrl && (
        <a href={wikiUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline">
          Read more on A Wiki of Ice and Fire <ExternalLinkIcon className="size-3.5" aria-hidden />
        </a>
      )}
    </aside>
  )
}
