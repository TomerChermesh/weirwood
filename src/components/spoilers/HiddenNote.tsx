import { ShieldCheckIcon } from 'lucide-react'
import type * as React from 'react'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { bookTitle } from '@/lib/spoilers'
import { cn } from '@/utils/cn'

/** Says how many items the spoiler shield left out, so a short list doesn't look incomplete by mistake. */
export const HiddenNote: React.FC<{ count: number; noun: string; className?: string }> = ({ count, noun, className }) => {
  const { readUpTo } = useSpoilerShield()
  if (count === 0 || readUpTo === null) return null
  const after = readUpTo === 0 ? 'from the books' : `after ${bookTitle(readUpTo)}`
  return (
    <p className={cn('flex items-center gap-2 text-sm text-muted-foreground', className)} role="status">
      <ShieldCheckIcon className="size-4 shrink-0 text-primary" aria-hidden />
      {count} {count === 1 ? noun : `${noun}s`} {after} {count === 1 ? 'is' : 'are'} hidden. Change this with the shield at the top of the page.
    </p>
  )
}
