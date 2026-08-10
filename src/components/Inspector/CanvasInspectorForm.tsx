import { ShieldCheck, WandSparkles } from 'lucide-react'

import {
  COMPOSITION_OPTIONS,
  LIGHTING_OPTIONS,
  MEDIUM_OPTIONS,
  STYLE_OPTIONS,
  WHITE_BALANCE_OPTIONS,
  getStyleRequiredMedium,
} from '@/services/creativeDirection'
import type { CanvasCreativeDirection, CreativeMedium, CreativeStylePreset } from '@/types'

import { ScrollArea } from '../ui'
import { CanvasPromptFields } from './CanvasPromptFields'
import { ChoiceChips } from './ChoiceChips'
import { ColorPaletteField } from './ColorPaletteField'
import { InspectorSection } from './InspectorSection'
import { OfficialStyleFields } from './OfficialStyleFields'
import { PhotoStyleFields } from './PhotoStyleFields'

interface CanvasInspectorFormProps {
  direction: CanvasCreativeDirection
  onUpdate: (patch: Partial<CanvasCreativeDirection>) => void
}

export function CanvasInspectorForm({ direction, onUpdate }: CanvasInspectorFormProps) {
  const setMedium = (medium: CreativeMedium) => {
    const required = getStyleRequiredMedium(direction.style)
    onUpdate(required && required !== medium ? { medium, style: 'none' } : { medium })
  }

  const setStyle = (style: CreativeStylePreset) => {
    const medium = getStyleRequiredMedium(style)
    onUpdate(
      medium ? { style, medium, ...(medium === 'photograph' ? {} : { artStyle: '' }) } : { style },
    )
  }
  const isPhoto = direction.medium === 'photograph'
  const showArtStyle =
    !isPhoto && (direction.medium !== 'auto' || Boolean(direction.artStyle.trim()))

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="border-b border-white/[0.065] p-3">
        <div className="rounded-xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.09] to-sky-500/[0.035] p-3">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-violet-200">
            <WandSparkles aria-hidden className="size-3.5" />
            Main image direction
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-500">
            Official style controls shape the whole image. Layer prompts supply positioned detail.
          </p>
        </div>
      </div>

      <CanvasPromptFields direction={direction} onUpdate={onUpdate} />

      <InspectorSection title="Official Style Description">
        <ChoiceChips
          label="Medium"
          value={direction.medium}
          options={MEDIUM_OPTIONS}
          onChange={setMedium}
        />
        <ChoiceChips
          label="Bundled style preset"
          value={direction.style}
          options={STYLE_OPTIONS}
          onChange={setStyle}
        />
        {direction.medium === 'auto' && (
          <p className="text-[9px] leading-relaxed text-zinc-600">
            Auto uses the photographic schema for style-only choices. Pick a non-photo medium to
            edit Art Style.
          </p>
        )}
        <OfficialStyleFields
          aesthetics={direction.aesthetics}
          artStyle={direction.artStyle}
          sceneDensity={direction.sceneDensity}
          showArtStyle={showArtStyle}
          onAestheticsChange={(aesthetics) => onUpdate({ aesthetics })}
          onArtStyleChange={(artStyle) =>
            onUpdate({ artStyle, ...(artStyle ? { style: 'none' } : {}) })
          }
          onSceneDensityChange={(sceneDensity) => onUpdate({ sceneDensity })}
        />
        {isPhoto ? (
          <PhotoStyleFields value={direction.photo} onChange={(photo) => onUpdate({ photo })} />
        ) : null}
        <ChoiceChips
          label="Lighting"
          value={direction.lighting}
          options={LIGHTING_OPTIONS}
          onChange={(lighting) => onUpdate({ lighting })}
        />
        <ChoiceChips
          label="White balance"
          value={direction.whiteBalance}
          options={WHITE_BALANCE_OPTIONS}
          onChange={(whiteBalance) => onUpdate({ whiteBalance })}
        />
        <ChoiceChips
          label="Composition"
          value={direction.composition}
          options={COMPOSITION_OPTIONS}
          onChange={(composition) => onUpdate({ composition })}
        />
      </InspectorSection>

      <InspectorSection title="Color Conditioning">
        <ColorPaletteField
          colors={direction.colorPalette}
          onChange={(colorPalette) => onUpdate({ colorPalette })}
        />
      </InspectorSection>

      <div className="m-3 flex gap-2 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.035] p-2.5">
        <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
        <p className="text-[10px] leading-relaxed text-zinc-500">
          Fields follow Ideogram 4's official style_description contract. Photo and art style are
          mutually exclusive; global palettes accept up to 16 colors.
        </p>
      </div>
    </ScrollArea>
  )
}
