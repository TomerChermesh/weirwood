import { motion } from 'motion/react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { type Section, sectionId } from '@/lib/arrange'
import { cn } from '@/utils/cn'

export interface SectionedListProps<T> {
  sections: Section<T>[]
  /** Whether to print section headings (off for a flat, unsectioned list). */
  showHeadings: boolean
  getKey: (item: T) => React.Key
  renderItem: (item: T, index: number) => React.ReactNode
  listClassName?: string
  /** Extra line under a heading, e.g. a region's capital. */
  describe?: (section: Section<T>) => React.ReactNode
}

/** A list split into titled sections (A–Z letters, regions, houses, eras…), each heading anchored for the jump bar. */
export const SectionedList = <T,>({ sections, showHeadings, getKey, renderItem, listClassName, describe }: SectionedListProps<T>) => {
  const reduced = usePrefersReducedMotion()
  return (
    <div className="space-y-12">
      {sections.map((section) => (
        <section key={section.key} id={sectionId(section.key)} aria-label={showHeadings ? section.label : undefined} tabIndex={-1} className="scroll-mt-40 outline-none">
          {showHeadings && (
            <motion.header
              initial={reduced ? false : { opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="mb-5 flex items-baseline gap-4 border-b border-gold/40 pb-2"
            >
              <h2 className={cn('text-ink', section.label.length <= 1 ? 'font-decorative text-4xl' : 'text-2xl')}>{section.label}</h2>
              <span className="text-sm text-muted-foreground">{section.items.length}</span>
              {describe && <span className="ms-auto hidden text-sm text-muted-foreground italic sm:block">{describe(section)}</span>}
            </motion.header>
          )}
          <ul className={listClassName}>
            {section.items.map((item, i) => (
              <li key={getKey(item)}>{renderItem(item, i)}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

const scrollToSection = (id: string, bar: HTMLElement | null, smooth: boolean, tries = 30) => {
  const target = document.getElementById(id)
  if (!target) {
    // The section may only render after the list grows (paging), so try again on the next frames.
    if (tries > 0) requestAnimationFrame(() => scrollToSection(id, bar, smooth, tries - 1))
    return
  }
  // Where the sticky bar will sit once scrolled, not where it is now (it may not be stuck yet).
  const stuckTop = bar ? Number.parseFloat(getComputedStyle(bar).top) || 0 : 0
  const offset = stuckTop + (bar?.offsetHeight ?? 0) + 16
  window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: smooth ? 'smooth' : 'auto' })
  window.history.replaceState(window.history.state, '', `#${id}`)
  target.focus({ preventScroll: true })
}

export interface SectionJumpBarProps<T> {
  sections: Section<T>[]
  className?: string
  label?: string
  /** Called before scrolling, so the page can show more items when the section is past the paging limit. */
  onJump?: (key: string) => void
}

/** Sticky jump bar of section shortcuts (letters, regions…). Hidden when there is only one section. */
export const SectionJumpBar = <T,>({ sections, className, label = 'Jump to', onJump }: SectionJumpBarProps<T>) => {
  const reduced = usePrefersReducedMotion()
  if (sections.length < 2) return null
  const jump = (event: React.MouseEvent<HTMLAnchorElement>, key: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    onJump?.(key)
    const bar = event.currentTarget.closest('nav')
    requestAnimationFrame(() => scrollToSection(sectionId(key), bar, !reduced))
  }
  return (
    <nav aria-label={label} className={cn('flex flex-wrap gap-1', className)}>
      {sections.map((s) => (
        <a
          key={s.key}
          href={`#${sectionId(s.key)}`}
          onClick={(e) => jump(e, s.key)}
          className={cn(
            'rounded-md border border-transparent px-2 py-1 font-display text-xs font-semibold text-muted-foreground transition-colors hover:border-gold/50 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
            s.label.length <= 1 && 'min-w-8 text-center text-sm',
          )}
        >
          {s.label}
        </a>
      ))}
    </nav>
  )
}
