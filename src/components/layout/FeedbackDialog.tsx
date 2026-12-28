import { CheckIcon, LoaderIcon, XIcon } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useState } from 'react'
import type * as React from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'too_many'

interface FeedbackDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const MAX_MESSAGE = 1000

/** A short note about the site: mistakes, missing people or ideas. Sent to /api/feedback and stored without contact details. */
export const FeedbackDialog: React.FC<FeedbackDialogProps> = ({ open, onOpenChange }) => {
  const { pathname } = useLocation()
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const send = async (event: React.FormEvent) => {
    event.preventDefault()
    setStatus('sending')
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, page: pathname, website }),
      })
      if (response.ok) {
        setMessage('')
        setStatus('sent')
      } else {
        setStatus(response.status === 429 ? 'too_many' : 'error')
      }
    } catch {
      setStatus('error')
    }
  }

  const change = (next: boolean) => {
    // Start fresh next time once a note went through; keep an unsent draft
    if (!next && status === 'sent') setStatus('idle')
    onOpenChange(next)
  }

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]" />
        <Dialog.Content className="parchment fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-lg border border-gold/40 p-6 shadow-2xl outline-none sm:inset-x-0 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="font-display text-xl text-ink">Send feedback</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="-me-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <XIcon className="size-5" aria-hidden />
            </Dialog.Close>
          </div>

          {status === 'sent' ? (
            <div role="status" className="mt-4 flex items-center gap-3 text-lg text-ink">
              <span className="grid size-10 shrink-0 place-items-center rounded-md border border-gold/40 text-primary">
                <CheckIcon className="size-5" aria-hidden />
              </span>
              Thanks, your note was sent.
            </div>
          ) : (
            <form onSubmit={(event) => void send(event)}>
              <Dialog.Description className="mt-1 text-muted-foreground">
                Found a mistake, someone missing, or an idea for the site? Write it here.
              </Dialog.Description>
              <label htmlFor="feedback-message" className="sr-only">
                Your feedback
              </label>
              <textarea
                id="feedback-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={MAX_MESSAGE}
                rows={5}
                required
                placeholder="What should change?"
                className="mt-4 w-full resize-y rounded-md border border-gold/40 bg-background/60 px-3 py-2 text-lg text-ink placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              />
              {/* Left empty by people; bots fill it in */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                className="hidden"
              />
              <p className="mt-2 text-sm text-muted-foreground">Notes are stored without your name or contact details.</p>
              {(status === 'error' || status === 'too_many') && (
                <p role="alert" className="mt-3 text-sm text-primary">
                  {status === 'too_many'
                    ? 'That is a lot of notes from this device today. Please try again tomorrow.'
                    : 'Your note could not be sent. Please try again in a moment.'}
                </p>
              )}
              <div className="mt-4 flex justify-end">
                <Button type="submit" disabled={status === 'sending' || !message.trim()}>
                  {status === 'sending' && <LoaderIcon className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
                  {status === 'sending' ? 'Sending' : 'Send feedback'}
                </Button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
