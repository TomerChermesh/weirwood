import { ChevronRightIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import type * as React from 'react'
import { CharacterChip } from '@/components/lore/chips'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import type { FamilyNode } from '@/lib/family-tree'
import { cn } from '@/utils/cn'

const Branch: React.FC<{ node: FamilyNode; depth: number; morph: boolean }> = ({ node, depth, morph }) => {
  const reduced = usePrefersReducedMotion()
  const [open, setOpen] = useState(depth < 2)
  const hasChildren = node.children.length > 0

  return (
    <li className="relative">
      <div className="flex items-center gap-1">
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={`${open ? 'Hide' : 'Show'} the children of ${node.person.name}`}
            className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-card text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <ChevronRightIcon className={cn('size-4 transition-transform', open && 'rotate-90')} aria-hidden />
          </button>
        ) : (
          <span className="size-7 shrink-0" aria-hidden />
        )}
        <CharacterChip character={node.person} className="min-w-0 flex-1" morph={morph} />
      </div>
      <AnimatePresence initial={false}>
        {hasChildren && open && (
          <motion.ul
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="ms-3.5 overflow-hidden border-s border-gold/50 ps-4"
          >
            {node.children.map((c) => (
              <Branch key={c.person.id} node={c} depth={depth + 1} morph={morph} />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  )
}

/** The whole descent, expandable branch by branch. `morph` names portraits for view transitions (off when another view on the page already does). */
export const FamilyTree: React.FC<{ trees: FamilyNode[]; morph?: boolean }> = ({ trees, morph = true }) => (
  <ul className="space-y-1" aria-label="Family tree">
    {trees.map((t) => (
      <Branch key={t.person.id} node={t} depth={0} morph={morph} />
    ))}
  </ul>
)
