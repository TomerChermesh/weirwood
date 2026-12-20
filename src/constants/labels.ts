import type { CanonStatus, EventKind } from '@/types/lore'

export const EVENT_KIND_LABELS: Record<EventKind, string> = {
  war: 'War',
  battle: 'Battle',
  rebellion: 'Rebellion',
  coronation: 'Coronation',
  reign: 'Reign',
  founding: 'Founding',
  conquest: 'Conquest',
  catastrophe: 'Catastrophe',
  wedding: 'Wedding',
  tournament: 'Tourney',
  death: 'Death',
  birth: 'Birth',
  treaty: 'Pact',
  migration: 'Migration',
  other: 'Chronicle',
}

export const CANON_LABELS: Record<CanonStatus, string> = {
  books: 'Books',
  books_disputed: 'Unverified',
  tv_only: 'TV only',
}

export const CANON_DESCRIPTIONS: Record<CanonStatus, string> = {
  books: 'Attested in the books.',
  books_disputed: 'Carried over from the original sheet and not yet matched to a book source.',
  tv_only: 'Appears only in the HBO series, not in the books.',
}

export const IMPORTANCE_LABELS: Record<number, string> = {
  1: 'Landmark',
  2: 'Major',
  3: 'Minor',
}
