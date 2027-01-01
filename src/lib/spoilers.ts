/**
 * Spoiler shield. Readers pick the last main-series book they have finished; details first revealed in later books
 * stay hidden. Book numbers match the database: 0 = known before the story, 1 = A Game of Thrones ...
 * 5 = A Dance with Dragons. `null` means the shield is off (everything shows).
 */
import { lifespanLabel } from '@/lib/years'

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

interface Mortal {
  birth_year: number | null
  birth_year_approx: boolean
  death_year: number | null
  death_year_approx: boolean
  death_revealed_in?: number | null
}

/** The death year the reader may see (null when unknown or hidden). */
export const visibleDeathYear = (c: Mortal, readUpTo: ReadUpTo): number | null =>
  isHidden(c.death_revealed_in, readUpTo) ? null : c.death_year

/** Lifespan text with a hidden death left out, so it reads "Born 283 AC" rather than giving the death away. */
export const shieldedLifespan = (c: Mortal, readUpTo: ReadUpTo): string =>
  lifespanLabel(c.birth_year, visibleDeathYear(c, readUpTo), { birthApprox: c.birth_year_approx, deathApprox: c.death_year_approx })

/** Keeps the events the reader may see and counts the rest. */
export const visibleEvents = <T extends { revealedIn: number }>(events: T[], readUpTo: ReadUpTo): { shown: T[]; hidden: number } => {
  const shown = events.filter((e) => !isHidden(e.revealedIn, readUpTo))
  return { shown, hidden: events.length - shown.length }
}
