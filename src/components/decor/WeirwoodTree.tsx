import { motion } from 'motion/react'
import { useMemo } from 'react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { cn } from '@/utils/cn'

/** Deterministic pseudo-random so the canopy is identical on every render and in tests. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

interface Leaf {
  x: number
  y: number
  r: number
  rot: number
  shade: string
}

const SHADES = ['#9e1f1a', '#b8281f', '#c7372a', '#871812', '#d44a35']

/**
 * An original illustration of a weirwood: bone-white bark, blood-red five-pointed leaves, and a sap-weeping face
 * carved into the trunk — the heart tree that remembers everything. Leaves drift down unless motion is reduced.
 */
export const WeirwoodTree: React.FC<{ className?: string; falling?: number }> = ({ className, falling = 9 }) => {
  const reduced = usePrefersReducedMotion()

  const leaves = useMemo<Leaf[]>(() => {
    const rand = seeded(7)
    return Array.from({ length: 140 }, () => {
      const angle = rand() * Math.PI * 2
      const dist = Math.sqrt(rand())
      return {
        x: 200 + Math.cos(angle) * dist * 175,
        y: 120 + Math.sin(angle) * dist * 85,
        r: 7 + rand() * 7,
        rot: rand() * 360,
        shade: SHADES[Math.floor(rand() * SHADES.length)],
      }
    })
  }, [])

  const drifting = useMemo(() => {
    const rand = seeded(42)
    return Array.from({ length: falling }, (_, i) => ({
      id: i,
      x: 60 + rand() * 280,
      delay: rand() * 10,
      duration: 9 + rand() * 6,
      sway: 20 + rand() * 30,
    }))
  }, [falling])

  return (
    <svg viewBox="0 0 400 420" className={cn('h-auto w-full', className)} role="img" aria-label="A weirwood heart tree with red leaves and a carved face">
      <defs>
        <linearGradient id="bark" x1="0" x2="1">
          <stop offset="0" stopColor="#bdb5a6" />
          <stop offset="0.45" stopColor="var(--bark)" />
          <stop offset="1" stopColor="#a39a8a" />
        </linearGradient>
        <symbol id="leaf" viewBox="-10 -10 20 20">
          {/* five-lobed leaf with rounded fingers, like an open red hand */}
          <path d="M0 9 C-0.6 6 -1 4.5 -1.4 3.6 C-3.6 5 -6.6 5.4 -8.4 4 C-6.6 3.4 -4.8 2.2 -3.8 0.8 C-6.4 -0.6 -8 -3.4 -7.4 -6 C-5.4 -4.6 -3.6 -3.2 -2.2 -2.6 C-2.8 -5.6 -1.8 -8.4 0 -9.6 C1.8 -8.4 2.8 -5.6 2.2 -2.6 C3.6 -3.2 5.4 -4.6 7.4 -6 C8 -3.4 6.4 -0.6 3.8 0.8 C4.8 2.2 6.6 3.4 8.4 4 C6.6 5.4 3.6 5 1.4 3.6 C1 4.5 0.6 6 0 9 Z" />
        </symbol>
      </defs>

      {/* roots */}
      <path d="M150 400 C170 370 180 350 182 330 L218 330 C220 350 230 370 252 400 Z" fill="url(#bark)" />
      <path d="M120 405 C150 395 168 380 180 360 M280 405 C250 395 232 380 220 360" stroke="#a39a8a" strokeWidth="8" fill="none" strokeLinecap="round" />

      {/* trunk and boughs */}
      <path
        d="M178 335 C172 280 176 230 168 190 C150 170 120 165 92 150 M222 335 C228 280 226 230 236 192 C258 172 290 168 318 150 M196 200 C192 170 196 140 200 110 C206 140 210 170 206 200"
        stroke="url(#bark)"
        strokeWidth="30"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M160 345 C172 318 170 288 164 262 C158 236 162 212 170 190 L232 190 C240 214 244 238 236 264 C230 290 228 318 240 345 Z" fill="url(#bark)" />
      <path d="M182 210 C178 240 186 270 180 300 M220 214 C226 246 214 276 222 312" stroke="#a39a8a" strokeWidth="2" fill="none" opacity="0.7" />

      {/* carved face, weeping red sap */}
      <g transform="translate(200 262)">
        <path d="M-22 -18 C-16 -24 -8 -24 -4 -18" stroke="#5a1410" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M22 -18 C16 -24 8 -24 4 -18" stroke="#5a1410" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="-13" cy="-10" rx="7" ry="4" fill="#3a0d0a" />
        <ellipse cx="13" cy="-10" rx="7" ry="4" fill="#3a0d0a" />
        <path d="M-13 -6 C-14 4 -12 12 -13 22" stroke="#9e1f1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M13 -6 C14 6 12 14 14 26" stroke="#9e1f1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M0 -4 L-4 10 L4 10 Z" fill="#8f877a" opacity="0.6" />
        <path d="M-14 22 C-6 16 6 16 14 22 C6 28 -6 28 -14 22 Z" fill="#3a0d0a" />
      </g>

      {/* canopy */}
      <g>
        {leaves.map((l, i) => (
          <use key={i} href="#leaf" x={l.x - l.r} y={l.y - l.r} width={l.r * 2} height={l.r * 2} fill={l.shade} transform={`rotate(${l.rot} ${l.x} ${l.y})`} />
        ))}
      </g>

      {/* drifting leaves */}
      {!reduced &&
        drifting.map((d) => (
          <motion.use
            key={d.id}
            href="#leaf"
            width="12"
            height="12"
            fill="#b8281f"
            initial={{ x: d.x, y: 150, opacity: 0, rotate: 0 }}
            animate={{ x: [d.x, d.x + d.sway, d.x - d.sway / 2, d.x + d.sway / 3], y: [150, 260, 340, 410], opacity: [0, 1, 1, 0], rotate: [0, 120, 240, 360] }}
            transition={{ duration: d.duration, delay: d.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}
    </svg>
  )
}
