import type * as React from 'react'
import { cn } from '@/utils/cn'

/** One side of the rule: a gold line that thins out away from the tree, like the line under the wordmark. */
const Rule: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
  const id = `ornament-fade-${side}`
  return (
    <svg viewBox="0 0 120 6" preserveAspectRatio="none" className="h-2 w-20 sm:w-36">
      <defs>
        <linearGradient id={id} x1={side === 'left' ? '0' : '1'} x2={side === 'left' ? '1' : '0'} y1="0" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <path d={side === 'left' ? 'M0 3 L120 1.6 L120 4.4 Z' : 'M120 3 L0 1.6 L0 4.4 Z'} fill={`url(#${id})`} />
    </svg>
  )
}

/** The weirwood between two gold rules, used under page titles and between sections. */
export const Ornament: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('flex items-center justify-center gap-3 text-gold', className)} aria-hidden>
    <Rule side="left" />
    <img
      src="/tree-60.webp"
      srcSet="/tree-60.webp 1x, /tree-120.webp 2x, /tree-180.webp 3x"
      alt=""
      width={53}
      height={60}
      loading="lazy"
      decoding="async"
      className="ornament-tree h-15 w-auto"
    />
    <Rule side="right" />
  </div>
)

export interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: React.ReactNode
  className?: string
  as?: 'h1' | 'h2'
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({ eyebrow, title, description, className, as: Tag = 'h2' }) => (
  <header className={cn('mx-auto max-w-3xl text-center', className)}>
    {eyebrow && <p className="brand-caps text-xs text-primary">{eyebrow}</p>}
    <Tag className={cn('mt-1 tracking-[5px]', Tag === 'h1' ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl')}>{title}</Tag>
    <Ornament className="mt-4" />
    {description && <p className="mt-4 text-lg text-balance text-muted-foreground italic">{description}</p>}
  </header>
)
