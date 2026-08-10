import { Check } from 'lucide-react'

import type { CreativeOption } from '@/services/creativeDirection'

import { cn } from '../ui'

interface ChoiceChipsProps<T extends string> {
  label: string
  value: T
  options: readonly CreativeOption<T>[]
  onChange: (value: T) => void
}

export function ChoiceChips<T extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceChipsProps<T>) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-600">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const selected = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              title={option.prompt || 'Let the bundled System Prompt decide'}
              onClick={() => onChange(option.id)}
              className={cn(
                'inline-flex min-h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-medium outline-none transition-all hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-violet-400/60',
                selected
                  ? 'border-violet-400/40 bg-violet-500/15 text-violet-200 shadow-[0_4px_16px_-8px_rgba(139,92,246,.8)]'
                  : 'border-white/[0.08] bg-white/[0.035] text-zinc-500 hover:border-white/15 hover:bg-white/[0.065] hover:text-zinc-300',
              )}
            >
              {selected && <Check aria-hidden className="size-3" />}
              {option.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
