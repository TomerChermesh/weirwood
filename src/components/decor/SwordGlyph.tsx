import { motion } from 'motion/react'
import { useId } from 'react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { type BladeFinish, type SwordDesign, swordDesign } from '@/lib/swords'
import { cn } from '@/utils/cn'

const BLADE_STOPS: Record<BladeFinish, [string, string, string]> = {
  valyrian: ['#73777d', '#26282c', '#5a5e63'],
  'red-black': ['#7a1a16', '#140f10', '#8f2a22'],
  milk: ['#ffffff', '#e4e1da', '#f6f3ee'],
  steel: ['#eef0f1', '#b9bdc1', '#8d9195'],
  flame: ['#ffd27a', '#e05a1e', '#ffb347'],
}

const Pommel: React.FC<{ design: SwordDesign; cx: number; cy: number }> = ({ design, cx, cy }) => {
  const { pommel, pommelColour, gem } = design
  if (pommel === 'wolf') {
    // A wolf's head in profile, facing away from the blade.
    return (
      <g>
        <path
          d={`M${cx + 6} ${cy - 6} L${cx - 2} ${cy - 9} L${cx - 6} ${cy - 15} L${cx - 7} ${cy - 7} L${cx - 15} ${cy - 2} L${cx - 9} ${cy + 3} L${cx - 2} ${cy + 3} L${cx + 6} ${cy + 7} Z`}
          fill={pommelColour}
          stroke="#9e978c"
          strokeWidth="0.6"
        />
        <circle cx={cx - 6} cy={cy - 3} r="1.4" fill={gem ?? '#8a1c2a'} />
      </g>
    )
  }
  if (pommel === 'lion') {
    return (
      <g>
        <circle cx={cx - 2} cy={cy} r="9" fill={pommelColour} />
        <path d={`M${cx - 11} ${cy} l-3 -3 l1 3 l-2 3 Z M${cx - 2} ${cy - 9} l-1 -3 l3 2 Z M${cx - 2} ${cy + 9} l-1 3 l3 -2 Z`} fill={pommelColour} />
        <circle cx={cx - 2} cy={cy} r="5" fill="none" stroke="#7a5a1a" strokeWidth="1" />
        <circle cx={cx - 4} cy={cy - 1.5} r="1.3" fill={gem ?? '#b3241c'} />
      </g>
    )
  }
  if (pommel === 'star') {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 4 : 10
      const a = (Math.PI / 5) * i - Math.PI / 2
      return `${(cx - 2 + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
    }).join(' ')
    return <polygon points={pts} fill={pommelColour} stroke="#cfc8b8" strokeWidth="0.6" />
  }
  if (pommel === 'disc') {
    return (
      <g>
        <ellipse cx={cx - 1} cy={cy} rx="4" ry="7" fill={pommelColour} />
        {gem && <circle cx={cx - 1} cy={cy} r="2" fill={gem} />}
      </g>
    )
  }
  return (
    <g>
      <circle cx={cx - 2} cy={cy} r="7" fill={pommelColour} />
      <circle cx={cx - 2} cy={cy} r={gem ? 2.8 : 2} fill={gem ?? '#ffffff'} opacity={gem ? 1 : 0.35} />
    </g>
  )
}

export interface SwordGlyphProps {
  slug?: string
  valyrian?: boolean
  className?: string
  style?: React.CSSProperties
}

/**
 * An original horizontal drawing of a named sword, built from its description in the books (see lib/swords.ts):
 * smoky rippled Valyrian steel, the red-and-black of Ice's daughters, Dawn's milk-white blade, Longclaw's wolf pommel.
 */
export const SwordGlyph: React.FC<SwordGlyphProps> = ({ slug, valyrian = false, className, style }) => {
  const reduced = usePrefersReducedMotion()
  const id = useId().replace(/:/g, '')
  const d = swordDesign(slug, valyrian)
  const [s0, s1, s2] = BLADE_STOPS[d.finish]

  const hiltEnd = 92
  const bladeLength = Math.min(196, 196 * d.length * 0.8)
  const tip = hiltEnd + bladeLength
  const half = 4.2 * d.width
  const blade = `M${hiltEnd} ${30 - half} L${tip - 14} ${30 - half * 0.8} L${tip} 30 L${tip - 14} ${30 + half * 0.8} L${hiltEnd} ${30 + half} Z`
  const gripStart = hiltEnd - 8 - 40 * Math.max(0.7, d.length)

  return (
    <svg viewBox="0 0 300 60" className={cn(className)} style={style} aria-hidden preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`blade-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s0} />
          <stop offset="0.5" stopColor={s1} />
          <stop offset="1" stopColor={s2} />
        </linearGradient>
        <pattern id={`ripple-${id}`} width="16" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 5 Q4 0 8 5 T16 5" fill="none" stroke={d.finish === 'red-black' ? '#c0392b' : '#a9afb5'} strokeOpacity="0.45" strokeWidth="0.8" />
        </pattern>
        <filter id={`glow-${id}`} x="-10%" y="-80%" width="120%" height="260%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {d.finish === 'flame' && (
        <motion.path
          d={blade}
          fill="#ff8a3d"
          filter={`url(#glow-${id})`}
          animate={reduced ? undefined : { opacity: [0.5, 0.95, 0.6] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <path d={blade} fill={`url(#blade-${id})`} />
      {(d.finish === 'valyrian' || d.finish === 'red-black') && <path d={blade} fill={`url(#ripple-${id})`} />}
      <path d={`M${hiltEnd} 30 L${tip - 6} 30`} stroke="#ffffff" strokeOpacity={d.finish === 'milk' ? 0.9 : 0.3} strokeWidth="0.7" />

      {/* crossguard */}
      <path
        d={`M${hiltEnd - 6} ${30 - 15 * d.width} Q${hiltEnd} 30 ${hiltEnd - 6} ${30 + 15 * d.width} L${hiltEnd + 2} ${30 + 13 * d.width} Q${hiltEnd + 7} 30 ${hiltEnd + 2} ${30 - 13 * d.width} Z`}
        fill={d.guard}
      />
      {/* grip, bound */}
      <rect x={gripStart} y="26" width={hiltEnd - 6 - gripStart} height="8" rx="3" fill={d.grip} />
      {Array.from({ length: Math.floor((hiltEnd - 6 - gripStart) / 7) }, (_, i) => (
        <path key={i} d={`M${gripStart + 3 + i * 7} 26 l4 8`} stroke="#000" strokeOpacity="0.35" strokeWidth="1.1" />
      ))}
      <Pommel design={d} cx={gripStart} cy={30} />
    </svg>
  )
}
