/**
 * Spoiler shield. Readers pick the last main-series book they have finished; details first revealed in later books
 * stay hidden. Book numbers match the database: 0 = known before the story, 1 = A Game of Thrones ...
 * 5 = A Dance with Dragons. `null` means the shield is off (everything shows).
 */
import { formatYear, lifespanLabel } from '@/lib/years'

export type ReadUpTo = number | null

export const BOOKS = [
  { number: 1, code: 'AGOT', title: 'A Game of Thrones' },
  { number: 2, code: 'ACOK', title: 'A Clash of Kings' },
  { number: 3, code: 'ASOS', title: 'A Storm of Swords' },
  { number: 4, code: 'AFFC', title: 'A Feast for Crows' },
  { number: 5, code: 'ADWD', title: 'A Dance with Dragons' },
] as const

export const bookTitle = (n: number): string => BOOKS.find((b) => b.number === n)?.title ?? 'the books'

/** Parses a stored setting; anything unexpected turns the shield off. */
export const parseReadUpTo = (raw: string | null): ReadUpTo => {
  if (raw === null || raw === '') return null
  const n = Number(raw)
  return Number.isInteger(n) && n >= 0 && n <= 5 ? n : null
}

/** Short label for the current setting, for the header button. */
export const readUpToLabel = (readUpTo: ReadUpTo): string =>
  readUpTo === null ? 'Spoilers shown' : readUpTo === 0 ? 'No books read' : `Read up to book ${readUpTo}`

/** Whether something first revealed in book `revealedIn` must stay hidden. */
export const isHidden = (revealedIn: number | null | undefined, readUpTo: ReadUpTo): boolean =>
  readUpTo !== null && revealedIn !== null && revealedIn !== undefined && revealedIn > readUpTo

export type Fate = 'missing' | 'presumed_dead'

interface Mortal {
  birth_year: number | null
  birth_year_approx: boolean
  death_year: number | null
  death_year_approx: boolean
  death_revealed_in?: number | null
  /** Set when the recorded death is a disappearance ('missing') or only reported ('presumed_dead'). */
  fate?: string | null
}

/** Narrows the database value to a known fate. */
export const fateOf = (c: { fate?: string | null }): Fate | null =>
  c.fate === 'missing' || c.fate === 'presumed_dead' ? c.fate : null

/** The death year the reader may see (null when unknown or hidden). */
export const visibleDeathYear = (c: Mortal, readUpTo: ReadUpTo): number | null =>
  isHidden(c.death_revealed_in, readUpTo) ? null : c.death_year

/**
 * Lifespan text. A hidden death is left out, so it reads "Born 283 AC" rather than giving the death away; someone who
 * vanished reads "Born 283 AC · missing since 298 AC", and a death that was only reported ends "· presumed dead".
 */
export const shieldedLifespan = (c: Mortal, readUpTo: ReadUpTo): string => {
  const death = visibleDeathYear(c, readUpTo)
  const fate = death === null ? null : fateOf(c)
  if (fate === 'missing') {
    const since = `missing since ${formatYear(death as number, c.death_year_approx)}`
    if (c.birth_year === null) return since.charAt(0).toUpperCase() + since.slice(1)
    return `${lifespanLabel(c.birth_year, null, { birthApprox: c.birth_year_approx })} · ${since}`
  }
  const span = lifespanLabel(c.birth_year, death, { birthApprox: c.birth_year_approx, deathApprox: c.death_year_approx })
  return fate === 'presumed_dead' ? `${span} · presumed dead` : span
}

const FATE_LABELS: Record<Fate, { fact: string; badge: string }> = {
  missing: { fact: 'Last seen', badge: 'Missing' },
  presumed_dead: { fact: 'Presumed dead', badge: 'Presumed dead' },
}

/** Label for the fact that records the end of someone's story. */
export const deathFactLabel = (c: { fate?: string | null }): string => {
  const fate = fateOf(c)
  return fate ? FATE_LABELS[fate].fact : 'Died'
}

/** Badge for the character header, or null for a plain death or none. */
export const fateBadge = (c: { fate?: string | null }): string | null => {
  const fate = fateOf(c)
  return fate ? FATE_LABELS[fate].badge : null
}

/** Keeps the events the reader may see and counts the rest. */
export const visibleEvents = <T extends { revealedIn: number }>(events: T[], readUpTo: ReadUpTo): { shown: T[]; hidden: number } => {
  const shown = events.filter((e) => !isHidden(e.revealedIn, readUpTo))
  return { shown, hidden: events.length - shown.length }
}
