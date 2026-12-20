import type { CharacterSummary } from '@/types/lore'

export interface FamilyNode {
  person: CharacterSummary
  children: FamilyNode[]
}

const byBirth = (a: CharacterSummary, b: CharacterSummary): number =>
  (a.birth_year ?? Number.MAX_SAFE_INTEGER) - (b.birth_year ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name)

/**
 * Builds descent trees from a house's members. A person hangs under their father if he is in the set,
 * otherwise under their mother; people with neither parent in the set become roots.
 * Lone roots (no children recorded in the house) are returned separately so the tree stays readable.
 */
export const buildFamilyTrees = (members: CharacterSummary[]): { trees: FamilyNode[]; others: CharacterSummary[] } => {
  const ids = new Set(members.map((m) => m.id))
  const childrenOf = new Map<number, CharacterSummary[]>()
  const roots: CharacterSummary[] = []

  for (const m of members) {
    const parent = m.father_id !== null && ids.has(m.father_id) ? m.father_id : m.mother_id !== null && ids.has(m.mother_id) ? m.mother_id : null
    if (parent === null || parent === m.id) roots.push(m)
    else childrenOf.set(parent, [...(childrenOf.get(parent) ?? []), m])
  }

  const seen = new Set<number>()
  const build = (person: CharacterSummary): FamilyNode => {
    seen.add(person.id)
    const kids = (childrenOf.get(person.id) ?? []).filter((c) => !seen.has(c.id)).sort(byBirth)
    return { person, children: kids.map(build) }
  }

  const trees: FamilyNode[] = []
  const others: CharacterSummary[] = []
  for (const r of roots.sort(byBirth)) {
    const node = build(r)
    if (node.children.length) trees.push(node)
    else others.push(r)
  }
  return { trees, others }
}

export const countNodes = (node: FamilyNode): number => 1 + node.children.reduce((n, c) => n + countNodes(c), 0)

const parentIn = (m: CharacterSummary, ids: Set<number>): number | null =>
  m.father_id !== null && ids.has(m.father_id) && m.father_id !== m.id
    ? m.father_id
    : m.mother_id !== null && ids.has(m.mother_id) && m.mother_id !== m.id
      ? m.mother_id
      : null

/** How prominent a member is, for picking the house's key figures. */
export const prominence = (m: CharacterSummary, childCount = 0): number =>
  (m.portrait_url ? 6 : 0) +
  (m.is_westeros_monarch ? 4 : 0) +
  (m.is_pov ? 4 : 0) +
  (m.titles.some((t) => /\b(king|queen|lord|lady|prince|princess)\b/i.test(t)) ? 1 : 0) +
  Math.min(childCount, 4) * 0.25

/** The members to show first: portraits, monarchs and point-of-view characters, most prominent first. */
export const keyFigures = (members: CharacterSummary[], limit = 12): CharacterSummary[] => {
  const ids = new Set(members.map((m) => m.id))
  const kids = new Map<number, number>()
  for (const m of members) {
    const p = parentIn(m, ids)
    if (p !== null) kids.set(p, (kids.get(p) ?? 0) + 1)
  }
  return members
    .map((m) => ({ m, score: prominence(m, kids.get(m.id) ?? 0) }))
    .filter((x) => x.score >= 1)
    .sort((a, b) => b.score - a.score || byBirth(a.m, b.m))
    .slice(0, limit)
    .map((x) => x.m)
}

export interface Bloodline {
  /** Direct line from the earliest known forebear in the house down to the parent. */
  ancestors: CharacterSummary[]
  person: CharacterSummary
  siblings: CharacterSummary[]
  children: CharacterSummary[]
}

/** One person's place in the house: their direct line up, their siblings and their children (same parent rule as the tree). */
export const bloodline = (members: CharacterSummary[], personId: number): Bloodline | null => {
  const person = members.find((m) => m.id === personId)
  if (!person) return null
  const ids = new Set(members.map((m) => m.id))
  const byId = new Map(members.map((m) => [m.id, m]))

  const ancestors: CharacterSummary[] = []
  const seen = new Set([person.id])
  let parentId = parentIn(person, ids)
  while (parentId !== null && !seen.has(parentId)) {
    const parent = byId.get(parentId)
    if (!parent) break
    seen.add(parentId)
    ancestors.unshift(parent)
    parentId = parentIn(parent, ids)
  }

  const myParent = parentIn(person, ids)
  const siblings = myParent === null ? [] : members.filter((m) => m.id !== person.id && parentIn(m, ids) === myParent).sort(byBirth)
  const children = members.filter((m) => m.id !== person.id && parentIn(m, ids) === person.id).sort(byBirth)
  return { ancestors, person, siblings, children }
}

/** Shortens a long line of forebears to its first and last few, reporting how many were folded away. */
export const foldAncestors = <T>(ancestors: T[], keepStart = 1, keepEnd = 3): { start: T[]; hidden: number; end: T[] } =>
  ancestors.length <= keepStart + keepEnd + 1
    ? { start: ancestors, hidden: 0, end: [] }
    : { start: ancestors.slice(0, keepStart), hidden: ancestors.length - keepStart - keepEnd, end: ancestors.slice(-keepEnd) }
