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
