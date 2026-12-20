import { useId } from 'react'
import type * as React from 'react'
import { cn } from '@/utils/cn'

/**
 * A horizontal longsword drawn in SVG. Valyrian steel gets the smoky, rippled blade the books describe;
 * other blades are plain bright steel.
 */
export const SwordGlyph: React.FC<{ valyrian?: boolean; className?: string; style?: React.CSSProperties }> = ({ valyrian = false, className, style }) => {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 300 40" className={cn('text-gold', className)} style={style} aria-hidden preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`blade-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={valyrian ? '#6b6e73' : '#e7e9ea'} />
          <stop offset="0.5" stopColor={valyrian ? '#2b2d31' : '#b9bdc1'} />
          <stop offset="1" stopColor={valyrian ? '#55585d' : '#8d9195'} />
        </linearGradient>
        {valyrian && (
          <pattern id={`ripple-${id}`} width="18" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 6 Q4.5 1 9 6 T18 6" fill="none" stroke="#9aa0a6" strokeOpacity="0.35" strokeWidth="0.8" />
          </pattern>
        )}
      </defs>
      {/* blade */}
      <path d="M86 15 L284 18 L296 20 L284 22 L86 25 Z" fill={`url(#blade-${id})`} />
      {valyrian && <path d="M86 15 L284 18 L296 20 L284 22 L86 25 Z" fill={`url(#ripple-${id})`} />}
      <path d="M86 20 L288 20" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6" />
      {/* crossguard, grip, pommel */}
      <rect x="78" y="4" width="8" height="32" rx="2" fill="currentColor" />
      <rect x="30" y="16" width="48" height="8" rx="3" fill="#4a2f1a" />
      <path d="M34 16 L40 24 M44 16 L50 24 M54 16 L60 24 M64 16 L70 24" stroke="#2e1c0f" strokeWidth="1.2" />
      <circle cx="24" cy="20" r="7" fill="currentColor" />
      <circle cx="24" cy="20" r="2.6" fill="var(--weirwood)" />
    </svg>
  )
}
