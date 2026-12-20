import { motion } from 'motion/react'
import { useId } from 'react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { dragonPalette, shade } from '@/lib/dragons'
import { cn } from '@/utils/cn'

export interface DragonGlyphProps {
  colours: string | null
  className?: string
  style?: React.CSSProperties
}

/**
 * An original illustration of a dragon in flight, painted in the colours the books give it: scales on the body,
 * a separate tone for the wing membranes, and an accent for eyes and crest. The wings beat slowly unless motion is
 * reduced. Undescribed dragons are drawn in a muted smoke tone.
 */
export const DragonGlyph: React.FC<DragonGlyphProps> = ({ colours, className, style }) => {
  const reduced = usePrefersReducedMotion()
  const uid = useId().replace(/:/g, '')
  const { body, wings, accent, known } = dragonPalette(colours)
  const bone = shade(body, -0.35)
  const belly = shade(body, 0.25)
  const membraneLight = shade(wings, 0.18)

  const wingBeat = reduced ? undefined : { rotate: [0, -10, 4, 0], scaleY: [1, 0.86, 1.04, 1] }
  const wingBeatRight = reduced ? undefined : { rotate: [0, 10, -4, 0], scaleY: [1, 0.86, 1.04, 1] }
  const beat = { duration: 2.8, repeat: Infinity, ease: 'easeInOut' as const }

  return (
    <svg viewBox="0 0 200 150" className={cn('h-auto', !known && 'opacity-70', className)} style={style} aria-hidden>
      <defs>
        <linearGradient id={`membrane-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={membraneLight} />
          <stop offset="1" stopColor={wings} />
        </linearGradient>
        <linearGradient id={`scales-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(body, 0.12)} />
          <stop offset="1" stopColor={shade(body, -0.2)} />
        </linearGradient>
      </defs>

      {/* far (left) wing */}
      <motion.g style={{ originX: '92px', originY: '62px' }} animate={wingBeat} transition={beat}>
        <path d="M92 62 L60 18 L8 6 L28 30 L14 40 L40 52 L30 64 L62 66 Z" fill={`url(#membrane-${uid})`} opacity="0.92" />
        <path d="M92 62 L60 18 L8 6 M60 18 L28 30 M60 18 L40 52 M60 18 L30 64" stroke={bone} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </motion.g>

      {/* tail */}
      <path d="M100 86 C120 104 150 108 168 124 C176 131 186 134 194 132 C184 140 168 138 158 130 C140 116 114 110 96 96 Z" fill={`url(#scales-${uid})`} />
      <path d="M194 132 L186 124 L190 136 Z" fill={accent} />

      {/* body and neck */}
      <path d="M66 70 C70 56 82 52 96 58 C112 64 118 78 112 92 C106 104 88 104 78 96 C70 90 64 82 66 70 Z" fill={`url(#scales-${uid})`} />
      <path d="M78 90 C86 98 100 98 108 90" stroke={belly} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M70 66 C62 54 58 42 48 36 C44 34 38 34 34 36 C40 40 44 46 52 50 C56 58 60 66 66 74 Z" fill={`url(#scales-${uid})`} />

      {/* head */}
      <path d="M34 36 C26 32 16 34 8 40 C14 42 18 44 22 44 C18 48 14 52 12 56 C20 54 28 48 34 46 C38 44 40 40 34 36 Z" fill={`url(#scales-${uid})`} />
      <path d="M30 34 L40 24 L38 34 Z M36 36 L48 28 L42 38 Z" fill={accent} />
      <circle cx="26" cy="39" r="1.8" fill={accent} />
      <circle cx="26" cy="39" r="0.7" fill="#000" />

      {/* spinal ridge */}
      <path
        d="M52 46 L56 40 L58 48 M62 56 L67 50 L68 58 M80 56 L85 49 L87 57 M98 60 L104 54 L104 62 M110 74 L117 70 L114 78"
        stroke={accent}
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />

      {/* legs */}
      <path d="M84 98 L80 112 L74 116 M80 112 L84 118 M102 96 L104 110 L98 116 M104 110 L110 114" stroke={bone} strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* near (right) wing */}
      <motion.g style={{ originX: '98px', originY: '62px' }} animate={wingBeatRight} transition={beat}>
        <path d="M98 62 L128 10 L192 2 L168 26 L186 36 L156 48 L170 60 L130 64 Z" fill={`url(#membrane-${uid})`} />
        <path d="M98 62 L128 10 L192 2 M128 10 L168 26 M128 10 L156 48 M128 10 L170 60" stroke={bone} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </motion.g>
    </svg>
  )
}
