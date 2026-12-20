import { motion } from 'motion/react'
import type * as React from 'react'
import { HouseSigil } from '@/components/heraldry/HouseSigil'
import { DEFAULT_FIELD } from '@/constants/heraldry'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import type { HouseSummary } from '@/types/lore'
import { cn } from '@/utils/cn'

export interface HouseBannerProps {
  house: HouseSummary
  /** Stagger the sway so a row of banners does not move in lockstep. */
  delay?: number
  size?: 'md' | 'lg'
  className?: string
  transitionName?: string
}

/**
 * A hanging cloth banner with a swallow-tail hem that sways as if in a draught through the great hall.
 * The motion stops entirely for visitors who prefer reduced motion.
 */
export const HouseBanner: React.FC<HouseBannerProps> = ({ house, delay = 0, size = 'md', className, transitionName }) => {
  const reduced = usePrefersReducedMotion()
  const cloth = house.colors[0] ?? DEFAULT_FIELD
  const trim = house.colors[1] ?? 'var(--gold)'

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* the pole */}
      <div className={cn('relative h-2 rounded-full bg-gradient-to-b from-[#7a5a2e] to-[#3d2b14] shadow', size === 'lg' ? 'w-48' : 'w-32')}>
        <span className="absolute -start-1.5 -top-1 size-4 rounded-full bg-gold shadow" />
        <span className="absolute -end-1.5 -top-1 size-4 rounded-full bg-gold shadow" />
      </div>
      <motion.div
        className={cn('relative origin-top', size === 'lg' ? 'w-44' : 'w-28')}
        animate={reduced ? undefined : { rotate: [0, 1.4, -1.1, 0.6, 0], skewX: [0, -1.5, 1.2, -0.4, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        <svg viewBox="0 0 100 150" className="w-full drop-shadow-[0_6px_8px_rgb(0_0_0/0.35)]" aria-hidden>
          <defs>
            <linearGradient id={`fold-${house.id}`} x1="0" x2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.28" />
              <stop offset="0.18" stopColor="#fff" stopOpacity="0.08" />
              <stop offset="0.5" stopColor="#000" stopOpacity="0.12" />
              <stop offset="0.78" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="1" stopColor="#000" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <path d="M0 0 H100 V150 L50 124 L0 150 Z" fill={cloth} />
          <path d="M0 0 H100 V150 L50 124 L0 150 Z" fill={`url(#fold-${house.id})`} />
          <path d="M5 4 H95 V140 L50 117 L5 140 Z" fill="none" stroke={trim} strokeWidth="2" opacity="0.85" />
        </svg>
        <div className="absolute inset-x-0 top-[13%] flex justify-center">
          <HouseSigil house={house} size={size === 'lg' ? 'lg' : 'md'} transitionName={transitionName} />
        </div>
      </motion.div>
    </div>
  )
}
