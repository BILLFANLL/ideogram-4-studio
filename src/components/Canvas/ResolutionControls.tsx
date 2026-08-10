import { ScanLine } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ResolutionDimensions, ResolutionSchema } from '@/services/resolution'
import { cn } from '@/components/ui/utils'

interface ResolutionControlsProps {
  schema: ResolutionSchema
  megapixels: number
  multiple: number
  dimensions: ResolutionDimensions
  onMegapixelsChange: (value: number) => void
  onMultipleChange: (value: number) => void
}

function numericOptions(min: number, max: number, step: number) {
  const count = Math.floor((max - min) / step + 1e-9)
  return Array.from({ length: count + 1 }, (_, index) => Number((min + index * step).toFixed(12)))
}

export function ResolutionControls(props: ResolutionControlsProps) {
  const mp = props.schema.megapixels
  const multiples = numericOptions(
    props.schema.multiple.min,
    props.schema.multiple.max,
    props.schema.multiple.step,
  )
  const quickMp = [mp.default / 2, mp.default, mp.default * 2, mp.default * 4].filter(
    (value) => value >= mp.min && value <= mp.max,
  )

  return (
    <div className="grid grid-cols-[1fr_180px] gap-4 rounded-xl border border-white/[.07] bg-black/20 p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="canvas-megapixels">Resolution</Label>
          <span className="font-mono text-[10px] text-zinc-500">
            {props.megapixels.toFixed(1)} MP
          </span>
        </div>
        <input
          id="canvas-megapixels"
          type="range"
          min={mp.min}
          max={mp.max}
          step={mp.step}
          value={props.megapixels}
          onChange={(event) => props.onMegapixelsChange(event.target.valueAsNumber)}
          className="h-1.5 w-full cursor-pointer accent-violet-500"
        />
        <div className="flex items-center gap-1.5">
          {quickMp.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => props.onMegapixelsChange(value)}
              className={cn(
                'h-7 rounded-md border px-2.5 text-[10px] font-semibold transition',
                props.megapixels === value
                  ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
                  : 'border-white/[.07] text-zinc-500 hover:bg-white/[.05] hover:text-zinc-300',
              )}
            >
              {value} MP
            </button>
          ))}
          <Input
            aria-label="Custom megapixels"
            type="number"
            min={mp.min}
            max={mp.max}
            step={mp.step}
            value={props.megapixels}
            onChange={(event) => props.onMegapixelsChange(event.target.valueAsNumber)}
            className="ml-auto h-7 w-[76px] px-2 text-[10px]"
          />
        </div>
      </div>

      <div className="flex flex-col justify-between border-l border-white/[.07] pl-4">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.1em] text-zinc-600">
            <ScanLine size={12} /> Final canvas
          </div>
          <div className="mt-2 text-xl font-semibold tracking-[-.04em] text-zinc-100">
            {props.dimensions.effective.width}
            <span className="mx-1 text-zinc-600">×</span>
            {props.dimensions.effective.height}
          </div>
          <div className="mt-1 text-[9px] text-zinc-600">
            Selector {props.dimensions.raw.width} × {props.dimensions.raw.height}
          </div>
        </div>
        <label className="mt-3 flex items-center justify-between text-[10px] text-zinc-500">
          Node multiple
          <select
            aria-label="Resolution multiple"
            value={props.multiple}
            onChange={(event) => props.onMultipleChange(Number(event.target.value))}
            className="focus-ring h-7 rounded-md border border-white/[.08] bg-zinc-900 px-2 text-[10px] text-zinc-300"
          >
            {multiples.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
