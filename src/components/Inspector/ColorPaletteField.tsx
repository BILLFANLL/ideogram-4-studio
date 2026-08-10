import { Plus, X } from 'lucide-react'
import { useState } from 'react'

import { MAX_GLOBAL_PALETTE_COLORS, normalizeHexColor } from '@/utils/colorPalette'

import { Button, Input, Label } from '../ui'

interface ColorPaletteFieldProps {
  colors: string[]
  onChange: (colors: string[]) => void
}

export function ColorPaletteField({ colors, onChange }: ColorPaletteFieldProps) {
  const [draft, setDraft] = useState('#7C3AED')
  const normalized = normalizeHexColor(draft)
  const duplicate = colors.some((color) => color.toUpperCase() === normalized)
  const full = colors.length >= MAX_GLOBAL_PALETTE_COLORS
  const valid = normalized !== null

  const addColor = () => {
    if (!valid || duplicate || full) return
    onChange([...colors, normalized])
  }

  return (
    <fieldset className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>Global color palette</Label>
        <span className="text-[9px] tabular-nums text-zinc-600">
          {colors.length}/{MAX_GLOBAL_PALETTE_COLORS}
        </span>
      </div>

      {colors.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Selected palette colors">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              title={`Remove ${color}`}
              aria-label={`Remove ${color}`}
              onClick={() => onChange(colors.filter((candidate) => candidate !== color))}
              className="group relative size-7 overflow-hidden rounded-lg border border-white/15 shadow-sm outline-none transition hover:-translate-y-px hover:border-white/30 focus-visible:ring-2 focus-visible:ring-violet-400/60"
              style={{ backgroundColor: color }}
            >
              <X className="absolute inset-0 m-auto size-3.5 text-white opacity-0 drop-shadow group-hover:opacity-100 group-focus-visible:opacity-100" />
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-1.5">
        <label className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/20">
          <span className="sr-only">Choose palette color</span>
          <input
            type="color"
            value={normalized ?? '#7C3AED'}
            onChange={(event) => setDraft(event.target.value.toUpperCase())}
            className="absolute -inset-1 size-10 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
        <Input
          aria-label="Hex palette color"
          value={draft}
          maxLength={7}
          placeholder="#1B3A5C"
          onChange={(event) => setDraft(event.target.value.toUpperCase())}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            addColor()
          }}
          className="h-8 min-w-0 font-mono text-xs uppercase"
        />
        <Button
          size="icon-sm"
          variant="secondary"
          aria-label="Add palette color"
          title={full ? 'The official schema allows up to 16 colors' : 'Add color'}
          disabled={!valid || duplicate || full}
          onClick={addColor}
        >
          <Plus className="size-3.5" />
        </Button>
      </div>

      <p className={valid || !draft ? 'text-[9px] text-zinc-600' : 'text-[9px] text-red-400'}>
        {valid || !draft
          ? 'Official image-wide conditioning · uppercase #RRGGBB · up to 16 colors.'
          : 'Enter a six-digit hex color such as #1B3A5C.'}
      </p>
    </fieldset>
  )
}
