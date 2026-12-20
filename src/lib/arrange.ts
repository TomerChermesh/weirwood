/** Sorting and sectioning helpers shared by every list page. Pure and framework-free. */

export interface Section<T> {
  key: string
  label: string
  items: T[]
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

export const compareText = (a: string, b: string): number => collator.compare(a, b)

/** The name a list is alphabetised by: "House Stark" files under S, "the Hound" under H. */
export const sortName = (name: string): string => name.replace(/^(House|The)\s+/i, '').trim()

/** First letter for A–Z sections; anything that is not a Latin letter files under "#". */
export const initialOf = (name: string): string => {
  const first = sortName(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .charAt(0)
    .toUpperCase()
  return /[A-Z]/.test(first) ? first : '#'
}

export const byName = <T extends { name: string }>(direction: 'asc' | 'desc' = 'asc') => (a: T, b: T): number =>
  (direction === 'asc' ? 1 : -1) * compareText(sortName(a.name), sortName(b.name))

/**
 * Splits an already-sorted list into labelled sections, keeping the order in which sections first appear
 * unless an explicit `order` of keys is given (unknown keys then go last, in first-seen order).
 */
export const sectionBy = <T>(
  items: T[],
  keyOf: (item: T) => string,
  labelOf: (key: string) => string = (k) => k,
  order?: string[],
): Section<T>[] => {
  const map = new Map<string, T[]>()
  for (const item of items) {
    const key = keyOf(item)
    const list = map.get(key)
    if (list) list.push(item)
    else map.set(key, [item])
  }
  const keys = [...map.keys()]
  if (order) {
    const rank = new Map(order.map((k, i) => [k, i]))
    keys.sort((a, b) => (rank.get(a) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b) ?? Number.MAX_SAFE_INTEGER))
  }
  return keys.map((key) => ({ key, label: labelOf(key), items: map.get(key) ?? [] }))
}

/** A–Z (or Z–A) sections by initial letter. */
export const alphabetSections = <T extends { name: string }>(items: T[], direction: 'asc' | 'desc' = 'asc'): Section<T>[] =>
  sectionBy([...items].sort(byName(direction)), (i) => initialOf(i.name))

/** Keeps only the first `limit` items across sections (for "show more" paging), dropping emptied sections. */
export const limitSections = <T>(sections: Section<T>[], limit: number): Section<T>[] => {
  const out: Section<T>[] = []
  let left = limit
  for (const s of sections) {
    if (left <= 0) break
    out.push({ ...s, items: s.items.slice(0, left) })
    left -= s.items.length
  }
  return out
}

/** How many items must be shown so that section `key` appears in full (for jumping past the paging limit). */
export const countThrough = <T>(sections: Section<T>[], key: string): number => {
  let total = 0
  for (const s of sections) {
    total += s.items.length
    if (s.key === key) return total
  }
  return total
}

/** URL-safe id for a section anchor, e.g. "section-the-north". */
export const sectionId = (key: string): string => `section-${key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other'}`
