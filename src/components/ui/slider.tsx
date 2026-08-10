import * as React from 'react'
import { cn } from './utils'

interface SliderProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange'
> {
  onValueChange?: (value: number) => void
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, min = 0, max = 100, value, defaultValue, onValueChange, ...props }, ref) => {
    const numeric = Number(value ?? defaultValue ?? min)
    const progress = ((numeric - Number(min)) / (Number(max) - Number(min))) * 100
    return (
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => onValueChange?.(Number(event.target.value))}
        className={cn(
          'h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-violet-500 [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-zinc-950 [&::-webkit-slider-thumb]:bg-violet-400',
          className,
        )}
        style={{
          background: `linear-gradient(90deg, rgb(139 92 246) ${progress}%, rgb(255 255 255 / .1) ${progress}%)`,
        }}
        {...props}
      />
    )
  },
)
Slider.displayName = 'Slider'
