import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-b from-violet-500 to-violet-600 text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,.75)] hover:from-violet-400 hover:to-violet-500',
        secondary:
          'border border-white/10 bg-white/[0.06] text-zinc-100 shadow-sm hover:border-white/20 hover:bg-white/[0.1]',
        ghost: 'text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100',
        destructive: 'bg-red-500/15 text-red-300 hover:bg-red-500/25',
        outline: 'border border-white/15 bg-transparent text-zinc-200 hover:bg-white/[0.06]',
      },
      size: {
        default: 'h-9 px-3.5',
        sm: 'h-8 rounded-md px-2.5 text-xs',
        icon: 'size-9 p-0',
        'icon-sm': 'size-7 rounded-md p-0',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
)
Button.displayName = 'Button'
