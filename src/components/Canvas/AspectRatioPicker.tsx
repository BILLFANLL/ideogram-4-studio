import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

import type { ResolutionAspectRatio } from '@/services/resolution'
import { cn } from '@/components/ui/utils'

interface AspectRatioPickerProps {
  options: readonly ResolutionAspectRatio[]
  value: ResolutionAspectRatio
  autoFocusSelected?: boolean
  onChange: (value: ResolutionAspectRatio) => void
}

function ratioParts(value: ResolutionAspectRatio) {
  const [ratio = '1:1', label = 'Canvas'] = value.split(/\s+\(|\)$/)
  const [width = 1, height = 1] = ratio.split(':').map(Number)
  return { ratio, label, width, height }
}

export function AspectRatioPicker({
  options,
  value,
  autoFocusSelected = false,
  onChange,
}: AspectRatioPickerProps) {
  return (
    <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Aspect ratio">
      {options.map((option) => {
        const active = option === value
        const { ratio, label, width, height } = ratioParts(option)
        return (
          <motion.button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            autoFocus={autoFocusSelected && active}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onChange(option)}
            className={cn(
              'focus-ring group relative flex min-h-[104px] flex-col items-center justify-center gap-2 rounded-xl border bg-white/[.025] p-2 transition-colors',
              active
                ? 'border-violet-400/55 bg-violet-500/[.1] shadow-[0_0_0_1px_rgba(139,92,246,.08)]'
                : 'border-white/[.07] hover:border-white/[.16] hover:bg-white/[.045]',
            )}
          >
            <span
              className={cn(
                'max-h-11 max-w-14 rounded-[4px] border bg-black/30 transition-colors',
                active ? 'border-violet-300/70 bg-violet-400/15' : 'border-zinc-600',
              )}
              style={{
                aspectRatio: `${width} / ${height}`,
                width: width >= height ? 48 : Math.max(20, (48 * width) / height),
                height: height >= width ? 44 : Math.max(20, (44 * height) / width),
              }}
            />
            <span className="text-[11px] font-semibold text-zinc-200">{ratio}</span>
            <span className="max-w-full truncate text-[9px] text-zinc-600">{label}</span>
            {active && (
              <span className="absolute right-2 top-2 grid size-4 place-items-center rounded-full bg-violet-400 text-zinc-950">
                <Check size={10} strokeWidth={3} />
              </span>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
