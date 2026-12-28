import { SmartphoneIcon } from 'lucide-react'
import { useState } from 'react'
import type * as React from 'react'
import { InstallSteps } from '@/components/layout/InstallSteps'
import { useInstall } from '@/hooks/use-install'
import { cn } from '@/utils/cn'

interface InstallButtonProps {
  className?: string
  /** Text on the button; the footer keeps the short form */
  label?: string
}

/** Adds Weirwood to the home screen: the browser's prompt where there is one, the Safari steps on iPhone. Hidden elsewhere. */
export const InstallButton: React.FC<InstallButtonProps> = ({ className, label = 'Add to home screen' }) => {
  const { mode, canInstall, promptInstall } = useInstall()
  const [steps, setSteps] = useState(false)
  if (!canInstall) return null

  return (
    <>
      <button
        type="button"
        onClick={() => (mode === 'prompt' ? void promptInstall() : setSteps(true))}
        className={cn(
          'inline-flex items-center gap-2 rounded-md border border-gold/50 px-4 py-2 font-display text-sm text-ink transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
          className,
        )}
      >
        <SmartphoneIcon className="size-4 text-primary" aria-hidden />
        {label}
      </button>
      <InstallSteps open={steps} onOpenChange={setSteps} />
    </>
  )
}
