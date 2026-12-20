import { useEffect, useState } from 'react'
import type * as React from 'react'
import type { Era } from '@/types/lore'
import { cn } from '@/utils/cn'

/** Sticky table of contents for the timeline; highlights the era currently on screen. */
export const EraRail: React.FC<{ eras: Era[] }> = ({ eras }) => {
  const [active, setActive] = useState<string | null>(eras[0]?.slug ?? null)

  useEffect(() => {
    const sections = eras.flatMap((e) => document.getElementById(e.slug) ?? [])
    if (!sections.length || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-30% 0px -60% 0px' },
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [eras])

  return (
    <nav aria-label="Ages" className="hidden lg:block">
      <ol className="sticky top-40 space-y-1 border-s border-gold/40">
        {eras.map((era) => (
          <li key={era.id}>
            <a
              href={`#${era.slug}`}
              aria-current={active === era.slug ? 'true' : undefined}
              className={cn(
                '-ms-px block border-s-2 py-1.5 ps-4 text-sm transition-colors',
                active === era.slug ? 'border-primary font-semibold text-primary' : 'border-transparent text-muted-foreground hover:text-foreground',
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
