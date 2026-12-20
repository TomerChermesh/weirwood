/** The toolbar that is sticky at the current screen size (pages may mark one for phones and one for wide screens). */
const visibleStickyBar = (): Element | null =>
  [...document.querySelectorAll('[data-sticky-bar]')].find((el) => getComputedStyle(el).position === 'sticky') ?? null

/** Where content starts below the sticky header and any sticky toolbar (`[data-sticky-bar]`), measured where the
 *  toolbar will sit once stuck rather than where it is now. */
export const stickyOffset = (bar: Element | null = visibleStickyBar()): number => {
  const header = document.querySelector('body header')
  if (!bar) return (header?.getBoundingClientRect().height ?? 0) + 16
  const stuckTop = Number.parseFloat(getComputedStyle(bar).top) || 0
  return stuckTop + (bar as HTMLElement).offsetHeight + 16
}

/** Scrolls so the element with `id` sits just below the sticky bars, retrying for a few frames in case it is still
 *  being rendered. Calls `onArrive` with the element once the scroll has been started. */
export const scrollToId = (
  id: string,
  { bar, smooth = true, onArrive, tries = 30 }: { bar?: Element | null; smooth?: boolean; onArrive?: (el: HTMLElement) => void; tries?: number } = {},
): void => {
  const target = document.getElementById(id)
  if (!target) {
    if (tries > 0) requestAnimationFrame(() => scrollToId(id, { bar, smooth, onArrive, tries: tries - 1 }))
    return
  }
  const top = target.getBoundingClientRect().top + window.scrollY - stickyOffset(bar)
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
  window.history.replaceState(window.history.state, '', `#${id}`)
  target.focus({ preventScroll: true })
  onArrive?.(target)
}

/** A brief glow on a heading the reader just jumped to. */
export const flash = (el: Element | null | undefined): void => {
  if (!el || typeof (el as HTMLElement).animate !== 'function') return
  ;(el as HTMLElement).animate(
    [
      { backgroundColor: 'color-mix(in oklab, var(--primary) 22%, transparent)', boxShadow: '0 0 0 6px color-mix(in oklab, var(--primary) 22%, transparent)' },
      { backgroundColor: 'transparent', boxShadow: '0 0 0 6px transparent' },
    ],
    { duration: 1400, delay: 350, easing: 'ease-out', fill: 'backwards' },
  )
}
