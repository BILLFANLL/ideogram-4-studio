import * as React from 'react'
import { cn } from './utils'

export const ScrollArea = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'overflow-auto [scrollbar-color:rgba(255,255,255,.16)_transparent] [scrollbar-width:thin]',
        className,
      )}
      {...props}
    />
  ),
)
ScrollArea.displayName = 'ScrollArea'
