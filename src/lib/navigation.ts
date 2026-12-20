export type NavDirection = 'forward' | 'back' | 'across'

const segments = (path: string): string[] => path.split(/[?#]/)[0].split('/').filter(Boolean)

/**
 * Which way a navigation "moves" through the app's hierarchy, so screen transitions can slide the right way:
 * deeper (list → detail) is forward, shallower (detail → list, anything → home) is back, siblings are across.
 */
export const navDirection = (from: string, to: string): NavDirection => {
  const a = segments(from)
  const b = segments(to)
  if (b.length > a.length) return 'forward'
  if (b.length < a.length) return 'back'
  return 'across'
}

/** A CSS-ident-safe view-transition-name for a shared element, e.g. ("sigil", "baratheon-of-kings-landing"). */
export const transitionName = (kind: string, slug: string): string => `${kind}-${slug.replace(/[^a-z0-9-]/gi, '')}`
