import { useId } from 'react'
import type * as React from 'react'
import { DEFAULT_FIELD, DEFAULT_CHARGE, readableOn } from '@/constants/heraldry'
import type { HouseSummary } from '@/types/lore'
import { cn } from '@/utils/cn'

/** A heater shield, the classic Westerosi escutcheon. 100×120 viewBox. */
const SHIELD_PATH = 'M4 4 H96 V52 C96 86 74 106 50 116 C26 106 4 86 4 52 Z'

export interface HouseSigilProps {
  house: Pick<HouseSummary, 'name' | 'colors' | 'sigil' | 'sigil_image_url'>
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  /** view-transition-name, so the sigil morphs between screens. Must be unique on the page. */
  transitionName?: string
}

const SIZES: Record<NonNullable<HouseSigilProps['size']>, string> = {
  sm: 'w-8',
  md: 'w-16',
  lg: 'w-28',
  xl: 'w-44',
}

const initialOf = (name: string): string => {
  const word = name.replace(/^House\s+/i, '').trim()
  return word.charAt(0).toUpperCase() || '?'
}

/**
 * Renders the house's sigil artwork when we have licensed art for it, and otherwise a heraldic placeholder:
 * a shield in the house's tinctures with its initial, so every house still reads at a glance.
 */
export const HouseSigil: React.FC<HouseSigilProps> = ({ house, size = 'md', className, transitionName }) => {
  const uid = useId().replace(/:/g, '')
  const field = house.colors[0] ?? DEFAULT_FIELD
  const charge = house.colors[1] ?? (readableOn(field) === 'light' ? DEFAULT_CHARGE : '#2a2118')
  const label = house.sigil ? `${house.name} sigil: ${house.sigil}` : `${house.name} sigil`

  return (
    <svg
      viewBox="0 0 100 120"
      role="img"
      aria-label={label}
      style={transitionName ? { viewTransitionName: transitionName } : undefined}
      className={cn('h-auto shrink-0 drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)]', SIZES[size], className)}
    >
      <title>{house.sigil_image_url ? label : `${label} (artwork placeholder)`}</title>
      <defs>
        <clipPath id={`clip-${uid}`}>
          <path d={SHIELD_PATH} />
        </clipPath>
        <linearGradient id={`sheen-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#clip-${uid})`}>
        <rect width="100" height="120" fill={field} />
        {house.sigil_image_url ? (
          <image href={house.sigil_image_url} x="8" y="8" width="84" height="100" preserveAspectRatio="xMidYMid meet" />
        ) : (
          <>
            {house.colors[2] && <path d="M4 4 L96 116 V4 Z" fill={house.colors[2]} opacity="0.9" />}
            <text
              x="50"
              y="72"
              textAnchor="middle"
              fontFamily="'Cinzel Decorative', 'Cinzel', serif"
              fontWeight="700"
              fontSize="54"
              fill={charge}
            >
              {initialOf(house.name)}
            </text>
          </>
        )}
        <rect width="100" height="120" fill={`url(#sheen-${uid})`} />
      </g>
      <path d={SHIELD_PATH} fill="none" stroke="var(--gold)" strokeWidth="4" />
      <path d={SHIELD_PATH} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1" transform="translate(50 60) scale(0.9) translate(-50 -60)" />
    </svg>
  )
}
