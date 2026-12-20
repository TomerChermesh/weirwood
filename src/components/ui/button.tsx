import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { buttonVariants } from '@/components/ui/variants'
import { cn } from '@/utils/cn'


export interface ButtonProps extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button: React.FC<ButtonProps> = ({ className, variant, size, asChild = false, ...props }) => {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}
