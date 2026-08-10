import { Plus, X } from 'lucide-react'
import { useState } from 'react'

import {
  MAX_ELEMENT_PALETTE_COLORS,
  normalizeElementColorPalette,
  normalizeHexColor,
} from '@/utils/colorPalette'

import { Button, Input, Label, cn } from '../ui'

interface ElementColorPaletteFieldProps {
  value: string[]
  onChange: (colors: string[]) => void
}

const ADD_COLORS = ['#1B3A5C', '#5B8FB9', '#C0392B', '#E6B422', '#FFFFFF']

interface PaletteColorProps {
  color: string
  onChange: (color: string) => void
  onRemove: () => void
}

function PaletteColor({ color, onChange, onRemove }: PaletteColorProps) {
  const [draft, setDraft] = useState(color)
  const invalid = draft.length > 0 && !normalizeHexColor(draft)

  const commit = () => {
    const normalized = normalizeHexColor(draft)
    if (normalized) onChange(normalized)
    setDraft(normalized ?? color)
  }

  return (
    <div className="flex items-center gap-1.5">
      <label
        className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-white/10 shadow-inner"
        style={{ backgroundColor: color }}
        title={`Choose ${color}`}
      >
        <input
          type="color"
          value={color.toLowerCase()}
          aria-label={`Choose palette color ${color}`}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(event) => onChange(event.target.value.toUpperCase())}
        />
      </label>
      <Input
        value={draft}
        aria-label={`Palette color ${color}`}
        aria-invalid={invalid}
        maxLength={7}
        spellCheck={false}
        className={cn(
          'h-8 min-w-0 flex-1 font-mono text-[11px] uppercase',
          invalid && 'border-rose-400/50 focus:border-rose-400/70',
        )}
        onBlur={commit}
        onChange={(event) => setDraft(event.target.value.toUpperCase())}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
            event.currentTarget.blur()
          }
          if (event.key === 'Escape') {
            setDraft(color)
            event.currentTarget.blur()
          }
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Remove palette color ${color}`}
        className="size-8 shrink-0 text-zinc-600 hover:text-rose-300"
        onClick={onRemove}
      >
        <X aria-hidden className="size-3.5" />
      </Button>
    </div>
  )
}

export function ElementColorPaletteField({ value, onChange }: ElementColorPaletteFieldProps) {
  const colors = normalizeElementColorPalette(value)
  const canAdd = colors.length < MAX_ELEMENT_PALETTE_COLORS

  const replace = (index: number, color: string) => {
    const next = colors.map((current, currentIndex) => (currentIndex === index ? color : current))
    onChange(normalizeElementColorPalette(next))
  }

  const add = () => {
    const color = ADD_COLORS.find((candidate) => !colors.includes(candidate)) ?? '#808080'
    onChange([...colors, color])
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label>Element palette</Label>
        <span className="text-[9px] tabular-nums text-zinc-600">
          {colors.length}/{MAX_ELEMENT_PALETTE_COLORS}
        </span>
      </div>
      {colors.length > 0 ? (
        <div className="space-y-1.5">
          {colors.map((color, index) => (
            <PaletteColor
              key={`${index}-${color}`}
              color={color}
              onChange={(next) => replace(index, next)}
              onRemove={() => onChange(colors.filter((_, itemIndex) => itemIndex !== index))}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-white/[0.08] px-2.5 py-2 text-[10px] leading-relaxed text-zinc-600">
          Optional · uppercase #RRGGBB · up to five colors for this element.
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!canAdd}
        className="h-7 w-full text-[10px]"
        onClick={add}
      >
        <Plus aria-hidden className="size-3" />
        Add color
      </Button>
    </div>
  )
}
