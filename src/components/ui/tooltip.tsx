import * as React from 'react'
import { cn } from './utils'

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
}

const sideClasses = {
  top: 'bottom-[calc(100%+7px)] left-1/2 -translate-x-1/2',
  bottom: 'top-[calc(100%+7px)] left-1/2 -translate-x-1/2',
  left: 'right-[calc(100%+7px)] top-1/2 -translate-y-1/2',
  right: 'left-[calc(100%+7px)] top-1/2 -translate-y-1/2',
}

export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  return (
    <span className="group/tooltip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-white/10 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-200 opacity-0 shadow-xl transition duration-150 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100',
          sideClasses[side],
          className,
        )}
      >
        {content}
      </span>
    </span>
  )
}
