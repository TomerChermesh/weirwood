import { FeatherIcon, RefreshCwIcon, ScrollTextIcon } from 'lucide-react'
import type * as React from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/misc'
import { cn } from '@/utils/cn'

export interface LoadingStateProps {
  label?: string
  variant?: 'quill' | 'grid'
  className?: string
}

export const LoadingState: React.FC<LoadingStateProps> = ({ label = 'Consulting the archives…', variant = 'quill', className }) => {
  if (variant === 'grid') {
    return (
      <div className={cn('grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4', className)} role="status" aria-live="polite">
        <span className="sr-only">{label}</span>
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-64 rounded-lg" />
        ))}
      </div>
    )
  }
  return (
    <div className={cn('flex min-h-64 flex-col items-center justify-center gap-3 text-muted-foreground', className)} role="status" aria-live="polite">
      <FeatherIcon className="size-7 animate-bounce text-primary motion-reduce:animate-none" aria-hidden />
      <span className="italic">{label}</span>
    </div>
  )
}

export interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  action?: React.ReactNode
  className?: string
}

export const ErrorState: React.FC<ErrorStateProps> = ({ title = 'The raven never arrived', message, onRetry, action, className }) => (
  <div role="alert" className={cn('parchment mx-auto flex max-w-xl flex-col items-center gap-3 rounded-lg px-6 py-12 text-center', className)}>
    <ScrollTextIcon className="size-10 text-primary" aria-hidden />
    <h2 className="text-xl">{title}</h2>
    <p className="text-muted-foreground">{message}</p>
    <div className="mt-2 flex flex-wrap justify-center gap-2">
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCwIcon aria-hidden />
          Try again
        </Button>
      )}
      {action}
    </div>
  </div>
)

export const EmptyState: React.FC<{ title: string; message?: string; className?: string }> = ({ title, message, className }) => (
  <div className={cn('rounded-lg border border-dashed border-gold/50 px-6 py-10 text-center', className)}>
    <p className="font-display text-lg text-ink">{title}</p>
    {message && <p className="mt-1 text-muted-foreground italic">{message}</p>}
  </div>
)
