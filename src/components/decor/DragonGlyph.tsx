import { motion } from 'motion/react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { dragonColour } from '@/lib/dragons'
import { cn } from '@/utils/cn'


/** An original winged-dragon silhouette, tinted by the dragon's scales, with a slow wingbeat. */
export const DragonGlyph: React.FC<{ colours: string | null; className?: string; style?: React.CSSProperties }> = ({ colours, className, style }) => {
  const reduced = usePrefersReducedMotion()
  const fill = dragonColour(colours)
  return (
    <svg viewBox="0 0 120 80" className={cn('h-auto', className)} style={style} aria-hidden>
      <motion.g
        style={{ originX: '60px', originY: '40px' }}
        animate={reduced ? undefined : { scaleY: [1, 0.82, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M58 38 C44 20 26 12 6 14 C18 20 22 26 24 32 C30 30 36 32 40 36 C34 36 30 40 30 44 C40 40 50 40 58 44 Z" fill={fill} opacity="0.92" />
        <path d="M62 38 C76 20 94 12 114 14 C102 20 98 26 96 32 C90 30 84 32 80 36 C86 36 90 40 90 44 C80 40 70 40 62 44 Z" fill={fill} opacity="0.92" />
      </motion.g>
      <path
        d="M60 30 C66 30 70 36 68 44 C66 52 62 58 64 66 C66 72 74 74 80 72 C74 78 62 78 58 70 C54 62 56 54 54 46 C52 40 54 32 60 30 Z"
        fill={fill}
      />
      <path d="M60 30 C58 24 60 20 64 18 L70 20 L66 22 L68 26 C66 28 64 30 60 30 Z" fill={fill} />
      <circle cx="65" cy="22" r="1.1" fill="var(--weirwood)" />
    </svg>
  )
}
