import type { VariantProps } from 'class-variance-authority'
import { ChevronDownIcon } from 'lucide-react'
import type * as React from 'react'
import { badgeVariants } from '@/components/ui/variants'
import { cn } from '@/utils/cn'


export interface BadgeProps extends React.ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

export const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
)

export const Card: React.FC<React.ComponentProps<'div'>> = ({ className, ...props }) => (
  <div className={cn('parchment rounded-lg', className)} {...props} />
)

export const Skeleton: React.FC<React.ComponentProps<'div'>> = ({ className, ...props }) => (
  <div className={cn('animate-pulse rounded-md bg-muted', className)} aria-hidden {...props} />
)

export interface SelectProps extends React.ComponentProps<'select'> {
  /** Classes for the wrapper (width, max-width); `className` styles the select itself. */
  wrapperClassName?: string
}

/** Native select with our own chevron, so the arrow keeps clear of the border in every browser and theme. */
export const Select: React.FC<SelectProps> = ({ className, wrapperClassName, children, ...props }) => (
  <span className={cn('relative inline-flex', wrapperClassName)}>
    <select
      className={cn(
        'h-10 w-full min-w-0 cursor-pointer appearance-none truncate rounded-md border border-input bg-card/70 ps-3 pe-10 font-serif text-base outline-none transition-[box-shadow,border-color] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30',
        className,
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDownIcon className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
  </span>
)

export const Input: React.FC<React.ComponentProps<'input'>> = ({ className, ...props }) => (
  <input
    className={cn(
      'h-10 w-full min-w-0 rounded-md border border-input bg-card/70 px-3 font-serif text-base shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)] outline-none transition-[box-shadow,border-color] placeholder:text-muted-foreground/80 placeholder:italic focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30',
      className,
    )}
    {...props}
  />
)

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

export interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
  className?: string
}

/** A small single-choice toggle group (keyboard accessible via native radio buttons). */
export const Segmented = <T extends string>({ label, value, options, onChange, className }: SegmentedProps<T>) => (
  <fieldset className={cn('inline-flex rounded-md border border-border bg-card/60 p-0.5', className)}>
    <legend className="sr-only">{label}</legend>
    {options.map((o) => (
      <label
        key={o.value}
        className={cn(
          'cursor-pointer rounded-[4px] px-3 py-1.5 font-display text-xs font-semibold tracking-wider uppercase transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50',
          value === o.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <input type="radio" className="sr-only" name={label} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
        {o.label}
      </label>
    ))}
  </fieldset>
)
