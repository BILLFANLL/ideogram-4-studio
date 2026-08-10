import { Check, X } from 'lucide-react'

import {
  AESTHETIC_OPTIONS,
  ART_STYLE_OPTIONS,
  SCENE_DENSITY_OPTIONS,
} from '@/services/creativeDirection'
import { cn, Label, Select } from '../ui'
import { InspectorTextArea } from './InspectorFields'

interface OfficialStyleFieldsProps {
  aesthetics: string[]
  artStyle: string
  sceneDensity: string
  showArtStyle: boolean
  onAestheticsChange: (aesthetics: string[]) => void
  onArtStyleChange: (artStyle: string) => void
  onSceneDensityChange: (sceneDensity: string) => void
}

export function OfficialStyleFields(props: OfficialStyleFieldsProps) {
  const selected = new Set(props.aesthetics)
  const toggleAesthetic = (value: string) => {
    props.onAestheticsChange(
      selected.has(value)
        ? props.aesthetics.filter((candidate) => candidate !== value)
        : [...props.aesthetics, value],
    )
  }

  return (
    <div className="space-y-4">
      <fieldset className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Aesthetics</Label>
          {props.aesthetics.length > 0 && (
            <button
              type="button"
              onClick={() => props.onAestheticsChange([])}
              className="inline-flex items-center gap-1 text-[9px] text-zinc-600 transition hover:text-zinc-300"
            >
              <X className="size-2.5" /> Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {AESTHETIC_OPTIONS.map((option) => {
            const active = selected.has(option.id)
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                title={option.prompt}
                onClick={() => toggleAesthetic(option.id)}
                className={cn(
                  'inline-flex min-h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-medium outline-none transition-all hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-violet-400/60',
                  active
                    ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                    : 'border-white/[0.08] bg-white/[0.035] text-zinc-500 hover:border-white/15 hover:text-zinc-300',
                )}
              >
                {active && <Check aria-hidden className="size-3" />}
                {option.label}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="canvas-scene-density">Scene density</Label>
        <Select
          id="canvas-scene-density"
          value={props.sceneDensity}
          onChange={(event) => props.onSceneDensityChange(event.target.value)}
          className="h-8 text-[10px]"
        >
          {SCENE_DENSITY_OPTIONS.map((option) => (
            <option key={option.id || 'auto'} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      {props.showArtStyle && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="canvas-art-style-preset">Art style example</Label>
            <Select
              id="canvas-art-style-preset"
              value={
                ART_STYLE_OPTIONS.some(({ id }) => id === props.artStyle) ? props.artStyle : ''
              }
              onChange={(event) => props.onArtStyleChange(event.target.value)}
              className="h-8 text-[10px]"
            >
              {ART_STYLE_OPTIONS.map((option) => (
                <option key={option.id || 'custom'} value={option.id}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
          <InspectorTextArea
            label="Art style"
            rows={3}
            value={props.artStyle}
            placeholder="Painterly and romantic illustration with fine, crisp linework."
            onChange={(event) => props.onArtStyleChange(event.target.value)}
          />
        </>
      )}
    </div>
  )
}
