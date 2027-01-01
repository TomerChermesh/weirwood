import { EyeIcon, ShieldCheckIcon } from 'lucide-react'
import { useState } from 'react'
import type * as React from 'react'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { bookTitle, isHidden } from '@/lib/spoilers'
import { cn } from '@/utils/cn'

export interface SpoilerGuardProps {
  /** The book that first reveals this content (0 = safe). */
  revealedIn: number | null | undefined
  /** What is hidden, for the placeholder ("summary", "titles"). */
  what: string
  children: React.ReactNode
  className?: string
  /** A one-line version for fact lists. */
  compact?: boolean
}

/**
 * Shows its content unless it spoils a book the reader hasn't finished. Hidden content is not rendered at all (so it
 * can't be selected or read aloud) until the reader chooses to show it.
 */
export const SpoilerGuard: React.FC<SpoilerGuardProps> = ({ revealedIn, what, children, className, compact = false }) => {
  const { readUpTo } = useSpoilerShield()
  const [shown, setShown] = useState(false)
  if (shown || !isHidden(revealedIn, readUpTo)) return <>{children}</>
  if (compact) {
    return (
      <span className={cn('inline-flex flex-wrap items-center gap-x-2 text-muted-foreground', className)}>
        <ShieldCheckIcon className="size-3.5 text-primary" aria-hidden />
        <span title={`Hidden until you have read ${bookTitle(revealedIn ?? 0)}`}>Hidden until book {revealedIn}</span>
        <button
          type="button"
          onClick={() => setShown(true)}
          aria-label={`Show the ${what}`}
          className="rounded-sm font-display text-xs text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Show
        </button>
      </span>
    )
  }
  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-dashed border-gold/50 px-4 py-3 text-sm text-muted-foreground', className)}>
      <ShieldCheckIcon className="size-4 shrink-0 text-primary" aria-hidden />
      <span className="flex-1">
        The {what} is hidden: it includes events up to <i>{bookTitle(revealedIn ?? 0)}</i>.
      </span>
      <button
        type="button"
        onClick={() => setShown(true)}
        className="inline-flex items-center gap-1.5 rounded-md border border-gold/50 px-2.5 py-1 font-display text-xs text-ink hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <EyeIcon className="size-3.5" aria-hidden />
        Show anyway
      </button>
    </div>
  )
}
