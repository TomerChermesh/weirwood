import type * as React from 'react'
import { cn } from '@/utils/cn'

/** A scribe's flourish used between sections, like the rules in a maester's book. */
export const Ornament: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('flex items-center justify-center gap-3 text-gold', className)} aria-hidden>
    <span className="h-px w-16 bg-gradient-to-r from-transparent to-current sm:w-28" />
    <svg viewBox="0 0 40 16" className="h-4 w-10">
      <path d="M0 8 C8 0 14 0 20 8 C26 16 32 16 40 8 C32 0 26 0 20 8 C14 16 8 16 0 8 Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="20" cy="8" r="2.4" fill="var(--weirwood)" />
    </svg>
    <span className="h-px w-16 bg-gradient-to-l from-transparent to-current sm:w-28" />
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
    <Tag className={cn('mt-1', Tag === 'h1' ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl')}>{title}</Tag>
    <Ornament className="mt-4" />
    {description && <p className="mt-4 text-lg text-balance text-muted-foreground italic">{description}</p>}
  </header>
)
