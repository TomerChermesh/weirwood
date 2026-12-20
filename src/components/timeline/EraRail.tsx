import { useEffect, useRef } from 'react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import type { Era } from '@/types/lore'
import { cn } from '@/utils/cn'
import { flash, scrollToId } from '@/utils/scroll'

export interface EraNavProps {
  eras: Era[]
  active: string | null
  onJump: (slug: string) => void
  /** `rail`: the sticky column beside the timeline (wide screens). `strip`: a scrolling row inside the toolbar (phones). */
  variant: 'rail' | 'strip'
}

/** Table of contents for the timeline: jumps to an age, lights it up and keeps the age being read highlighted. */
export const EraNav: React.FC<EraNavProps> = ({ eras, active, onJump, variant }) => {
  const reduced = usePrefersReducedMotion()
  const strip = useRef<HTMLOListElement>(null)

  // Keep the highlighted age visible in the phone strip as the reader scrolls (DOM only, no state).
  useEffect(() => {
    if (variant !== 'strip' || !active) return
    // Scroll only the strip itself: scrollIntoView would also scroll the page and cut short a jump in progress.
    const row = strip.current
    const item = row?.querySelector<HTMLElement>(`[data-era="${active}"]`)
    if (row && item) row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' })
  }, [active, variant, reduced])

  const jump = (event: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    onJump(slug)
    scrollToId(slug, { smooth: !reduced, onArrive: (el) => !reduced && flash(el.querySelector('header')) })
  }

  if (variant === 'strip') {
    return (
      <nav aria-label="Ages">
        <ol ref={strip} className="relative flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {eras.map((era) => (
            <li key={era.id} data-era={era.slug} className="shrink-0">
              <a
                href={`#${era.slug}`}
                onClick={(e) => jump(e, era.slug)}
                aria-current={active === era.slug ? 'true' : undefined}
                className={cn(
                  'block rounded-full border px-3 py-1 font-display text-xs whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                  active === era.slug ? 'border-primary bg-primary text-primary-foreground' : 'border-gold/40 text-muted-foreground hover:text-foreground',
                )}
              >
                {era.name}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    )
  }

  return (
    <nav aria-label="Ages" className="hidden lg:block">
      <ol className="sticky top-[calc(12rem+env(safe-area-inset-top))] space-y-1 border-s border-gold/40">
        {eras.map((era) => (
          <li key={era.id}>
            <a
              href={`#${era.slug}`}
              onClick={(e) => jump(e, era.slug)}
              aria-current={active === era.slug ? 'true' : undefined}
              className={cn(
                '-ms-px block border-s-2 py-1.5 ps-4 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                active === era.slug ? 'border-primary bg-primary/10 font-semibold text-primary' : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {era.name}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
