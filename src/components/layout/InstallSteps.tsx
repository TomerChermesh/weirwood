import { PlusSquareIcon, ShareIcon, XIcon } from 'lucide-react'
import { Dialog } from 'radix-ui'
import type * as React from 'react'

interface InstallStepsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** The two Safari steps. iOS has no install button a page can press. */
export const InstallSteps: React.FC<InstallStepsProps> = ({ open, onOpenChange }) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]" />
      <Dialog.Content className="parchment fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-lg border border-gold/40 p-6 shadow-2xl outline-none sm:inset-x-0 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2">
        <div className="flex items-start justify-between gap-4">
          <Dialog.Title className="font-display text-xl text-ink">Weirwood on your home screen</Dialog.Title>
          <Dialog.Close
            aria-label="Close"
            className="-me-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <XIcon className="size-5" aria-hidden />
          </Dialog.Close>
        </div>
        <Dialog.Description className="mt-1 text-muted-foreground">Two taps in Safari:</Dialog.Description>
        <ol className="mt-4 space-y-3 text-lg text-ink">
          <li className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-md border border-gold/40 text-primary">
              <ShareIcon className="size-5" aria-hidden />
            </span>
            Tap the Share button in Safari&rsquo;s toolbar
          </li>
          <li className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-md border border-gold/40 text-primary">
              <PlusSquareIcon className="size-5" aria-hidden />
            </span>
            Scroll down and choose Add to Home Screen
          </li>
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">Don&rsquo;t see it? Open weirwood.tomerchermesh.com in Safari and try again.</p>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
)
