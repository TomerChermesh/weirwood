import { motion } from 'motion/react'
import { useMemo } from 'react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { cn } from '@/utils/cn'

/** Deterministic pseudo-random so the drift pattern is identical on every render. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const LEAF_PATH = 'M0 -10 C6 -6 7 2 0 10 C-7 2 -6 -6 0 -10 Z M0 -8 L0 9'

/**
 * The Weirwood emblem, breathing slowly, with red leaves drifting down past it.
 * Everything holds still for visitors who prefer reduced motion.
 */
export const HeroEmblem: React.FC<{ className?: string; leaves?: number }> = ({ className, leaves = 10 }) => {
  const reduced = usePrefersReducedMotion()
  const drift = useMemo(() => {
    const rand = seeded(42)
    return Array.from({ length: leaves }, (_, i) => ({
      id: i,
      x: 18 + rand() * 64,
      delay: rand() * 9,
      duration: 8 + rand() * 6,
      sway: 6 + rand() * 10,
      size: 10 + rand() * 8,
      hue: ['#9e1f1a', '#b8281f', '#c7372a', '#871812'][i % 4],
    }))
  }, [leaves])

  return (
    <div className={cn('relative aspect-square', className)}>
      <div className="absolute inset-[8%] rounded-full bg-primary/20 blur-3xl" aria-hidden />
      {/* The light-theme filter sits on a wrapper: on the image it would clash with the drop shadow. */}
      <div className="ornament-tree relative size-full">
        <motion.img
          src="/emblem-480.webp"
          srcSet="/emblem-480.webp 480w, /emblem-900.webp 900w"
          sizes="(min-width: 1024px) 440px, 80vw"
          alt="The Weirwood emblem: a pale tree with blood-red leaves inside a ring"
          width={480}
          height={543}
          className="size-full object-contain drop-shadow-[0_24px_40px_rgb(0_0_0/0.45)]"
          initial={reduced ? false : { opacity: 0, scale: 0.94, y: 12 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: [1, 1.015, 1], y: [0, -6, 0] }}
          transition={reduced ? undefined : { opacity: { duration: 0.8 }, scale: { duration: 7, repeat: Infinity, ease: 'easeInOut' }, y: { duration: 7, repeat: Infinity, ease: 'easeInOut' } }}
        />
      </div>
      {!reduced && (
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
          {drift.map((d) => (
            <motion.path
              key={d.id}
              d={LEAF_PATH}
              fill={d.hue}
              stroke="#5a1410"
              strokeWidth="0.6"
              initial={{ x: d.x, y: 30, opacity: 0, rotate: 0, scale: d.size / 20 }}
              animate={{
                x: [d.x, d.x + d.sway, d.x - d.sway / 2, d.x + d.sway / 3],
                y: [30, 60, 85, 108],
                opacity: [0, 0.95, 0.9, 0],
                rotate: [0, 140, 250, 360],
              }}
              transition={{ duration: d.duration, delay: d.delay, repeat: Infinity, ease: 'linear' }}
            />
          ))}
        </svg>
      )}
    </div>
  )
}
