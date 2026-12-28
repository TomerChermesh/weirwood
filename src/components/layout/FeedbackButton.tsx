import { MessageSquareIcon } from 'lucide-react'
import { useState } from 'react'
import type * as React from 'react'
import { FeedbackDialog } from '@/components/layout/FeedbackDialog'
import { cn } from '@/utils/cn'

/** Opens the feedback form, styled like the other quiet outlined buttons in the footer. */
export const FeedbackButton: React.FC<{ className?: string }> = ({ className }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex items-center gap-2 rounded-md border border-gold/50 px-4 py-2 font-display text-sm text-ink transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
          className,
        )}
      >
        <MessageSquareIcon className="size-4 text-primary" aria-hidden />
        Send feedback
      </button>
      <FeedbackDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
