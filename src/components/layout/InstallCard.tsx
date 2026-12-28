import { SmartphoneIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import type * as React from 'react'
import { InstallSteps } from '@/components/layout/InstallSteps'
import { PageContainer } from '@/components/lore/chips'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/misc'
import { useInstall } from '@/hooks/use-install'

/** A small offer to put Weirwood on the home screen. Gone once installed, dismissed, or where it can't work. */
export const InstallCard: React.FC = () => {
  const { mode, canInstall, dismissed, promptInstall, dismiss } = useInstall()
  const [steps, setSteps] = useState(false)
  if (!canInstall || dismissed) return null
  const add = () => (mode === 'prompt' ? void promptInstall() : setSteps(true))

  return (
    <PageContainer className="pb-10">
      <Card className="mx-auto max-w-2xl p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-md border border-gold/40 text-primary">
            <SmartphoneIcon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg text-ink">Weirwood on your home screen</h2>
            <p className="text-muted-foreground">Opens like an app, full screen, one tap away.</p>
          </div>
          <Button className="hidden sm:inline-flex" onClick={add}>
            Add to home screen
          </Button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Not now"
            className="grid size-9 shrink-0 place-items-center self-start rounded-md text-muted-foreground hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:self-center"
          >
            <XIcon className="size-4" aria-hidden />
          </button>
        </div>
        {/* On phones the button gets its own row, so the text isn't squeezed */}
        <Button className="mt-3 w-full sm:hidden" onClick={add}>
          Add to home screen
        </Button>
      </Card>
      <InstallSteps open={steps} onOpenChange={setSteps} />
    </PageContainer>
  )
}
