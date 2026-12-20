import { motion } from 'motion/react'
import {
  CastleIcon,
  CrownIcon,
  FlameIcon,
  HandshakeIcon,
  HeartIcon,
  type LucideIcon,
  MapPinIcon,
  ScrollTextIcon,
  ShieldIcon,
  SkullIcon,
  SparklesIcon,
  SwordsIcon,
  TrophyIcon,
  WavesIcon,
} from 'lucide-react'
import type * as React from 'react'
import { CanonBadge } from '@/components/lore/chips'
import { HouseSigil } from '@/components/heraldry/HouseSigil'
import { Badge } from '@/components/ui/misc'
import { EVENT_KIND_LABELS } from '@/constants/labels'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { sourceName } from '@/lib/sources'
import { formatSpan } from '@/lib/years'
import type { EventKind, HouseSummary, TimelineEntry } from '@/types/lore'
import { cn } from '@/utils/cn'

export const EVENT_ICONS: Record<EventKind, LucideIcon> = {
  war: SwordsIcon,
  battle: SwordsIcon,
  rebellion: ShieldIcon,
  coronation: CrownIcon,
  reign: CrownIcon,
  founding: CastleIcon,
  conquest: FlameIcon,
  catastrophe: FlameIcon,
  wedding: HeartIcon,
  tournament: TrophyIcon,
  death: SkullIcon,
  birth: SparklesIcon,
  treaty: HandshakeIcon,
  migration: WavesIcon,
  other: ScrollTextIcon,
}

export interface EventCardProps {
  event: TimelineEntry
  houses?: Map<number, HouseSummary>
  side?: 'start' | 'end'
  className?: string
}

export const EventCard: React.FC<EventCardProps> = ({ event, houses, side = 'end', className }) => {
  const reduced = usePrefersReducedMotion()
  const Icon = EVENT_ICONS[event.kind]
  const eventHouses = houses ? event.houseIds.flatMap((id) => houses.get(id) ?? []).slice(0, 6) : []
  const landmark = event.importance === 1

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, x: side === 'start' ? -24 : 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={cn('parchment relative rounded-lg p-5', landmark && 'ring-1 ring-primary/40', className)}
      aria-labelledby={`event-${event.id}`}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-display font-semibold text-primary">{formatSpan({ start: event.year, end: event.endYear }, event.yearApprox)}</span>
        <Badge variant={landmark ? 'default' : 'muted'}>
          <Icon aria-hidden />
          {EVENT_KIND_LABELS[event.kind]}
        </Badge>
        <CanonBadge canon={event.canon} />
      </div>
      <h3 id={`event-${event.id}`} className={cn('mt-2 leading-snug', landmark ? 'text-2xl' : 'text-xl')}>
        {event.wikiUrl ? (
          <a href={event.wikiUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
            {event.name}
          </a>
        ) : (
          event.name
        )}
      </h3>
      {event.location && (
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground italic">
          <MapPinIcon className="size-3.5" aria-hidden />
          {event.location}
        </p>
      )}
      {event.summary && <p className={cn('mt-3', landmark && 'drop-cap')}>{event.summary}</p>}
      {(eventHouses.length > 0 || event.sources.length > 0) && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex -space-x-1.5" aria-label="Houses involved">
            {eventHouses.map((h) => (
              <HouseSigil key={h.id} house={h} size="sm" />
            ))}
          </div>
          {event.sources.length > 0 && (
            <p className="text-xs text-muted-foreground italic">{event.sources.slice(0, 2).map(sourceName).join(' · ')}</p>
          )}
        </div>
      )}
    </motion.article>
  )
}
