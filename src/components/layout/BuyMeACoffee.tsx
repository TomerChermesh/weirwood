import { CoffeeIcon } from 'lucide-react'
import type * as React from 'react'
import { BUY_ME_A_COFFEE_URL } from '@/constants/support'
import { cn } from '@/utils/cn'

/** Link to Tomer's Buy Me a Coffee page, styled as a quiet outlined button. */
export const BuyMeACoffee: React.FC<{ className?: string }> = ({ className }) => (
  <a
    href={BUY_ME_A_COFFEE_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(
      'inline-flex items-center gap-2 rounded-md border border-gold/50 px-4 py-2 font-display text-sm text-ink transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
      className,
    )}
  >
    <CoffeeIcon className="size-4 text-primary" aria-hidden />
    Buy me a coffee
    <span className="sr-only">(opens in a new tab)</span>
  </a>
)
