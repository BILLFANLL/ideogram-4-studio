import * as React from 'react'
import { cn } from './utils'

interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean
  onCheckedChange?: (checked: boolean) => void
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked, onCheckedChange, className, disabled, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        'relative h-5 w-9 rounded-full border border-white/10 bg-white/10 outline-none transition focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:opacity-50',
        checked && 'border-violet-400/50 bg-violet-500',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'absolute left-0.5 top-0.5 size-3.5 rounded-full bg-white shadow-sm transition-transform',
          checked && 'translate-x-4',
        )}
      />
    </button>
  ),
)
Switch.displayName = 'Switch'
