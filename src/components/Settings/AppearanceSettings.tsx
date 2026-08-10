import { Moon, Sun } from 'lucide-react'

import type { AppTheme } from '@/types'

import { cn } from '../ui'

interface AppearanceSettingsProps {
  theme: AppTheme
  onThemeChange: (theme: AppTheme) => void
}

const OPTIONS = [
  { id: 'light', label: 'Light', description: 'Bright canvas workspace', icon: Sun },
  { id: 'dark', label: 'Dark', description: 'Focused studio workspace', icon: Moon },
] as const

export function AppearanceSettings({ theme, onThemeChange }: AppearanceSettingsProps) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-zinc-100">Appearance</h2>
        <p className="mt-1 text-sm text-zinc-500">Choose how Ideogram 4 Studio looks.</p>
      </div>
      <div
        role="radiogroup"
        aria-label="Color theme"
        className="grid grid-cols-2 gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3 shadow-sm"
      >
        {OPTIONS.map((option) => {
          const selected = option.id === theme
          const Icon = option.icon
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onThemeChange(option.id)}
              className={cn(
                'focus-ring flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all hover:-translate-y-px',
                selected
                  ? 'border-violet-400/45 bg-violet-500/10 shadow-[0_8px_24px_-14px_rgba(139,92,246,.65)]'
                  : 'border-white/[0.08] bg-black/15 hover:border-violet-400/25',
              )}
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-xl border',
                  selected
                    ? 'border-violet-400/30 bg-violet-500/15 text-violet-500'
                    : 'border-white/10 bg-white/[0.035] text-zinc-500',
                )}
              >
                <Icon aria-hidden className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-zinc-200">{option.label}</span>
                <span className="mt-0.5 block truncate text-[10px] text-zinc-600">
                  {option.description}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
