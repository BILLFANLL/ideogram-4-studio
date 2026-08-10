import { Check, Type } from 'lucide-react'
import { type KeyboardEvent, useId, useRef } from 'react'

import {
  matchesTypographyPreset,
  TYPOGRAPHY_PRESETS,
  type TypographyPreset,
} from '@/services/typography'
import type { ElementStyle } from '@/types'

import { cn } from '../ui'

interface TypographyPresetPickerProps {
  style: Partial<ElementStyle>
  onApply: (preset: TypographyPreset) => void
}

function previewTracking(value: string): string | undefined {
  if (value === 'tight tracking') return '-0.04em'
  if (value === 'tracked caps') return '0.12em'
  if (value === 'wide letter-spacing') return '0.18em'
  return undefined
}

export function TypographyPresetPicker({ style, onApply }: TypographyPresetPickerProps) {
  const labelId = useId()
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])
  const selectedIndex = TYPOGRAPHY_PRESETS.findIndex((preset) =>
    matchesTypographyPreset(style, preset),
  )

  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const supportedKeys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']
    if (!supportedKeys.includes(event.key)) return
    event.preventDefault()
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1
    const nextIndex =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? TYPOGRAPHY_PRESETS.length - 1
          : (index + direction + TYPOGRAPHY_PRESETS.length) % TYPOGRAPHY_PRESETS.length
    onApply(TYPOGRAPHY_PRESETS[nextIndex])
    optionRefs.current[nextIndex]?.focus()
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <span
          id={labelId}
          className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-600"
        >
          Typography presets
        </span>
        <span className="text-[9px] text-zinc-700">Applies all type settings</span>
      </div>
      <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-2">
        {TYPOGRAPHY_PRESETS.map((preset, index) => {
          const selected = index === selectedIndex
          const presetStyle = preset.style
          return (
            <button
              key={preset.id}
              ref={(node) => {
                optionRefs.current[index] = node
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${preset.label}. ${preset.description}`}
              tabIndex={selected || (selectedIndex < 0 && index === 0) ? 0 : -1}
              onClick={() => onApply(preset)}
              onKeyDown={(event) => navigate(event, index)}
              className={cn(
                'group relative min-h-24 overflow-hidden rounded-xl border p-2.5 text-left outline-none transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/[0.065] focus-visible:ring-2 focus-visible:ring-violet-400/60',
                selected
                  ? 'border-violet-400/45 bg-violet-500/[0.12] shadow-[0_8px_24px_-14px_rgba(139,92,246,.9)]'
                  : 'border-white/[0.08] bg-white/[0.03] hover:border-white/15',
              )}
            >
              <span className="flex items-start justify-between gap-1">
                <Type
                  aria-hidden
                  className="size-3 text-zinc-600 transition-colors group-hover:text-zinc-400"
                />
                {selected && <Check aria-hidden className="size-3 text-violet-300" />}
              </span>
              <span
                aria-hidden
                className="mt-2 block truncate text-zinc-100"
                style={{
                  fontFamily: presetStyle.fontFamily,
                  fontSize: Math.min(18, Math.max(11, presetStyle.fontSize / 3)),
                  fontWeight: presetStyle.fontWeight,
                  fontStyle: presetStyle.fontStyle,
                  textAlign: presetStyle.textAlign,
                  textTransform:
                    presetStyle.textCase === 'uppercase'
                      ? 'uppercase'
                      : presetStyle.textCase === 'lowercase'
                        ? 'lowercase'
                        : 'none',
                  letterSpacing: previewTracking(presetStyle.letterSpacing),
                }}
              >
                {preset.sample}
              </span>
              <span className="mt-1.5 block truncate text-[9px] font-medium text-zinc-500">
                {preset.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
