import type { NavDirection } from '@/lib/navigation'

let lastLinkNavigation = 0

/** Tells the CSS which way the next view transition should slide (see `html[data-nav]` in index.css). */
export const announceNavigation = (direction: NavDirection): void => {
  document.documentElement.dataset.nav = direction
  lastLinkNavigation = Date.now()
}

/** True right after an in-app link click, when a view transition already animates the change. */
export const isLinkNavigation = (): boolean => Date.now() - lastLinkNavigation < 1000
