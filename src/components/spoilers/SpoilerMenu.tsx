import { CheckIcon, ShieldCheckIcon, ShieldIcon } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import type * as React from 'react'
import { Button } from '@/components/ui/button'
import { useSpoilerShield } from '@/hooks/use-spoiler-shield'
import { BOOKS, readUpToLabel } from '@/lib/spoilers'

const ALL = 'all'

const itemClass =
  'relative flex cursor-pointer items-center gap-3 rounded-md py-2 ps-8 pe-3 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground'

/** Header control: pick the last book you have finished, and later details are hidden across the site. */
export const SpoilerMenu: React.FC = () => {
  const { readUpTo, setReadUpTo } = useSpoilerShield()
  const on = readUpTo !== null
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Spoiler shield: ${readUpToLabel(readUpTo)}`} title={readUpToLabel(readUpTo)}>
          {on ? <ShieldCheckIcon className="text-primary" aria-hidden /> : <ShieldIcon aria-hidden />}
          {on && (
            <span className="absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-primary font-display text-[10px] leading-none text-primary-foreground" aria-hidden>
              {readUpTo}
            </span>
          )}
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-72 rounded-lg border border-gold/40 bg-popover p-1.5 text-popover-foreground shadow-xl"
        >
          <DropdownMenu.Label className="px-3 pt-2 font-display text-sm text-ink">How far have you read?</DropdownMenu.Label>
          <p className="px-3 pt-1 pb-2 text-xs text-muted-foreground">
            Deaths, summaries and events from later books are hidden on character and house pages and on the timeline.
          </p>
          <DropdownMenu.RadioGroup
            value={readUpTo === null ? ALL : String(readUpTo)}
            onValueChange={(v) => setReadUpTo(v === ALL ? null : Number(v))}
          >
            <DropdownMenu.RadioItem value={ALL} className={itemClass}>
              <Indicator />
              All the books (show everything)
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="0" className={itemClass}>
              <Indicator />
              None yet
            </DropdownMenu.RadioItem>
            <DropdownMenu.Separator className="my-1 h-px bg-gold/25" />
            {BOOKS.map((b) => (
              <DropdownMenu.RadioItem key={b.number} value={String(b.number)} className={itemClass}>
                <Indicator />
                <span className="flex-1">{b.title}</span>
                <span className="text-xs text-muted-foreground">Book {b.number}</span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

const Indicator: React.FC = () => (
  <DropdownMenu.ItemIndicator className="absolute start-2.5">
    <CheckIcon className="size-4 text-primary" aria-hidden />
  </DropdownMenu.ItemIndicator>
)
