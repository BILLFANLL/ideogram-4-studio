import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from './utils'

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <span className="relative block">
    <select
      ref={ref}
      className={cn(
        'h-9 w-full appearance-none rounded-lg border border-white/10 bg-zinc-950 px-3 pr-8 text-sm text-zinc-100 outline-none transition focus:border-violet-400/55 focus:ring-2 focus:ring-violet-500/10 disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDown
      aria-hidden
      className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-zinc-500"
    />
  </span>
))
Select.displayName = 'Select'
