import type {
  CanvasCreativeDirection,
  CreativeComposition,
  CreativeLighting,
  CreativeMedium,
  CreativeStylePreset,
  CreativeWhiteBalance,
} from '@/types'
import { normalizeGlobalColorPalette } from '@/utils/colorPalette'

export interface CreativeOption<T extends string> {
  id: T
  label: string
  prompt: string
}

export interface StyleOption extends CreativeOption<CreativeStylePreset> {
  medium?: Exclude<CreativeMedium, 'auto'>
}

export const MEDIUM_OPTIONS: readonly CreativeOption<CreativeMedium>[] = [
  { id: 'auto', label: 'Auto', prompt: '' },
  { id: 'photograph', label: 'Photograph', prompt: 'photograph' },
  { id: 'illustration', label: 'Illustration', prompt: 'illustration' },
  { id: 'painting', label: 'Painting', prompt: 'painting' },
  { id: '3d-render', label: '3D render', prompt: '3D render' },
  { id: 'graphic-design', label: 'Graphic design', prompt: 'graphic design' },
]

/** Exact aesthetics seen in the official Ideogram 4 structured-prompt examples. */
export const AESTHETIC_OPTIONS: readonly CreativeOption<string>[] = [
  { id: 'Cinematic', label: 'Cinematic', prompt: 'Cinematic' },
  { id: 'Minimal', label: 'Minimal', prompt: 'Minimal' },
  { id: 'Serene', label: 'Serene', prompt: 'Serene' },
  { id: 'Quiet stillness', label: 'Quiet stillness', prompt: 'Quiet stillness' },
  { id: 'Romantic', label: 'Romantic', prompt: 'Romantic' },
  { id: 'Ornate', label: 'Ornate', prompt: 'Ornate' },
  { id: 'Dreamy', label: 'Dreamy', prompt: 'Dreamy' },
  { id: 'Grand sweeping scale', label: 'Grand scale', prompt: 'Grand sweeping scale' },
  {
    id: 'Deep atmospheric depth',
    label: 'Atmospheric depth',
    prompt: 'Deep atmospheric depth',
  },
  { id: 'Hand-drawn doodles', label: 'Hand-drawn', prompt: 'Hand-drawn doodles' },
  { id: 'Moody', label: 'Moody', prompt: 'Moody' },
  { id: 'Desaturated', label: 'Desaturated', prompt: 'Desaturated' },
  { id: 'Playful', label: 'Playful', prompt: 'Playful' },
  { id: 'Vibrant', label: 'Vibrant', prompt: 'Vibrant' },
  { id: 'Professional', label: 'Professional', prompt: 'Professional' },
  { id: 'Geometric', label: 'Geometric', prompt: 'Geometric' },
  { id: 'Joyful', label: 'Joyful', prompt: 'Joyful' },
  { id: 'Triumphant', label: 'Triumphant', prompt: 'Triumphant' },
]

/** Natural-language density hints distilled from the official sparse and maximalist examples. */
export const SCENE_DENSITY_OPTIONS: readonly CreativeOption<string>[] = [
  { id: '', label: 'Auto', prompt: '' },
  { id: 'minimal, spacious scene', label: 'Minimal', prompt: 'minimal, spacious scene' },
  { id: 'naturally populated scene', label: 'Natural', prompt: 'naturally populated scene' },
  { id: 'detailed, layered scene', label: 'Detailed', prompt: 'detailed, layered scene' },
  {
    id: 'maximalist, packed edge-to-edge',
    label: 'Maximalist',
    prompt: 'maximalist, packed edge-to-edge',
  },
]

/** art_style values quoted or directly consolidated from the official examples. */
export const ART_STYLE_OPTIONS: readonly CreativeOption<string>[] = [
  { id: '', label: 'Custom / none', prompt: '' },
  {
    id: 'Painterly and romantic illustration with fine, crisp linework.',
    label: 'Painterly romantic',
    prompt: 'Painterly and romantic illustration with fine, crisp linework.',
  },
  {
    id: 'Hand-drawn editorial illustration, flat color fills with subtle ink linework.',
    label: 'Hand-drawn editorial',
    prompt: 'Hand-drawn editorial illustration, flat color fills with subtle ink linework.',
  },
  {
    id: 'Soft contemporary illustration with clean confident linework and light cel-shading.',
    label: 'Soft contemporary',
    prompt: 'Soft contemporary illustration with clean confident linework and light cel-shading.',
  },
  {
    id: 'Flat vector illustration with bold outlines.',
    label: 'Flat vector outlines',
    prompt: 'Flat vector illustration with bold outlines.',
  },
  {
    id: 'Flat vector design with generous whitespace and sans-serif typography.',
    label: 'Minimal vector design',
    prompt: 'Flat vector design with generous whitespace and sans-serif typography.',
  },
]

export const STYLE_OPTIONS: readonly StyleOption[] = [
  { id: 'none', label: 'No preset', prompt: '' },
  {
    id: 'iphone-photo',
    label: 'iPhone photo',
    prompt: 'iPhone photo',
    medium: 'photograph',
  },
  {
    id: '35mm-film-photograph',
    label: '35mm film',
    prompt: '35mm film photograph',
    medium: 'photograph',
  },
  {
    id: 'studio-ghibli-animation',
    label: 'Studio Ghibli',
    prompt: 'Studio Ghibli animation',
    medium: 'illustration',
  },
  {
    id: 'pixar-3d-animation',
    label: 'Pixar 3D',
    prompt: 'Pixar 3D animation',
    medium: '3d-render',
  },
  {
    id: 'editorial-digital-painting',
    label: 'Editorial painting',
    prompt: 'editorial digital painting',
    medium: 'illustration',
  },
  {
    id: 'flat-vector-illustration',
    label: 'Flat vector',
    prompt: 'flat vector illustration',
    medium: 'illustration',
  },
]

export const LIGHTING_OPTIONS: readonly CreativeOption<CreativeLighting>[] = [
  { id: 'auto', label: 'Auto', prompt: '' },
  {
    id: 'ambient-natural-light',
    label: 'Ambient natural',
    prompt: 'ambient natural light',
  },
  { id: 'natural-daylight', label: 'Natural daylight', prompt: 'natural daylight' },
  { id: 'overcast-daylight', label: 'Overcast daylight', prompt: 'overcast daylight' },
  { id: 'diffused-daylight', label: 'Diffused daylight', prompt: 'diffused daylight' },
  {
    id: 'soft-late-afternoon-light',
    label: 'Late afternoon',
    prompt: 'soft late-afternoon light',
  },
  {
    id: 'cool-overcast-dusk-light',
    label: 'Overcast dusk',
    prompt: 'cool overcast dusk light',
  },
  {
    id: 'low-angle-late-afternoon-light',
    label: 'Low-angle afternoon',
    prompt: 'soft, low-angle light of late afternoon',
  },
  {
    id: 'north-facing-window-daylight',
    label: 'North window',
    prompt: 'neutral daylight from a north-facing window',
  },
  { id: 'cool-open-shade', label: 'Cool open shade', prompt: 'cool open shade' },
  {
    id: 'flat-illustrated-light',
    label: 'Flat illustrated',
    prompt: 'flat illustrated lighting with soft drop shadows',
  },
  {
    id: 'golden-hour-backlighting',
    label: 'Golden backlight',
    prompt: 'golden hour backlighting with atmospheric haze',
  },
  {
    id: 'even-diffuse-studio-lighting',
    label: 'Diffuse studio',
    prompt: 'even, diffuse studio lighting',
  },
  {
    id: 'low-key-deep-shadows',
    label: 'Low-key',
    prompt: 'low-key lighting with deep shadows',
  },
  {
    id: 'rim-light-dramatic-shadows',
    label: 'Rim light',
    prompt: 'rim light with dramatic shadows',
  },
  {
    id: 'bright-afternoon-sunlight',
    label: 'Bright afternoon',
    prompt: 'bright afternoon sunlight with long soft shadows',
  },
  {
    id: 'overcast-diffused-soft-shadows',
    label: 'Soft overcast',
    prompt: 'overcast daylight, diffused, with soft subtle shadows',
  },
]

export const WHITE_BALANCE_OPTIONS: readonly CreativeOption<CreativeWhiteBalance>[] = [
  { id: 'auto', label: 'Auto', prompt: '' },
  {
    id: 'neutral-white-balance',
    label: 'Neutral',
    prompt: 'neutral white balance',
  },
  {
    id: 'cool-neutral-white-balance',
    label: 'Cool-neutral',
    prompt: 'cool-neutral white balance',
  },
]

export const COMPOSITION_OPTIONS: readonly CreativeOption<CreativeComposition>[] = [
  { id: 'auto', label: 'Auto', prompt: '' },
  { id: 'off-center', label: 'Off-center', prompt: 'off-center' },
  { id: 'rule-of-thirds', label: 'Rule of thirds', prompt: 'rule-of-thirds' },
  { id: 'asymmetrical', label: 'Asymmetrical', prompt: 'asymmetrical' },
  { id: 'leading-lines', label: 'Leading lines', prompt: 'leading lines' },
  { id: 'centered', label: 'Centered', prompt: 'centered' },
  { id: 'symmetrical', label: 'Symmetrical', prompt: 'symmetrical' },
]

export const DEFAULT_CREATIVE_DIRECTION: CanvasCreativeDirection = {
  prompt: '',
  negativePrompt: '',
  medium: 'auto',
  style: 'none',
  lighting: 'auto',
  whiteBalance: 'auto',
  composition: 'auto',
  aesthetics: [],
  photo: { shot: '', viewpoint: '', lens: '', depthOfField: '', film: '', custom: '' },
  artStyle: '',
  colorPalette: [],
  sceneDensity: '',
}

function normalizeStrings(value: unknown, maximum = Number.POSITIVE_INFINITY): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  return value.flatMap((candidate) => {
    if (typeof candidate !== 'string') return []
    const normalized = candidate.trim()
    const key = normalized.toLocaleLowerCase()
    if (!normalized || seen.has(key) || seen.size >= maximum) return []
    seen.add(key)
    return [normalized]
  })
}

function normalizeText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function isOption<T extends string>(
  value: unknown,
  options: readonly CreativeOption<T>[],
): value is T {
  return options.some((option) => option.id === value)
}

/** Normalizes persisted/imported values and reconciles a style with its required medium. */
export function normalizeCreativeDirection(value: unknown): CanvasCreativeDirection {
  const input =
    value && typeof value === 'object' ? (value as Partial<CanvasCreativeDirection>) : {}
  const style = isOption(input.style, STYLE_OPTIONS) ? input.style : 'none'
  const styleOption = STYLE_OPTIONS.find((option) => option.id === style)
  const medium = styleOption?.medium
    ? styleOption.medium
    : isOption(input.medium, MEDIUM_OPTIONS)
      ? input.medium
      : 'auto'
  const photo = input.photo && typeof input.photo === 'object' ? input.photo : undefined

  return {
    prompt: typeof input.prompt === 'string' ? input.prompt : '',
    negativePrompt: typeof input.negativePrompt === 'string' ? input.negativePrompt : '',
    medium,
    style,
    lighting: isOption(input.lighting, LIGHTING_OPTIONS) ? input.lighting : 'auto',
    whiteBalance: isOption(input.whiteBalance, WHITE_BALANCE_OPTIONS) ? input.whiteBalance : 'auto',
    composition: isOption(input.composition, COMPOSITION_OPTIONS) ? input.composition : 'auto',
    aesthetics: normalizeStrings(input.aesthetics),
    photo: {
      shot: normalizeText(photo?.shot),
      viewpoint: normalizeText(photo?.viewpoint),
      lens: normalizeText(photo?.lens),
      depthOfField: normalizeText(photo?.depthOfField),
      film: normalizeText(photo?.film),
      custom: normalizeText(photo?.custom),
    },
    artStyle: normalizeText(input.artStyle),
    colorPalette: normalizeGlobalColorPalette(input.colorPalette),
    sceneDensity: normalizeText(input.sceneDensity),
  }
}

function promptFor<T extends string>(id: T, options: readonly CreativeOption<T>[]): string {
  return options.find((option) => option.id === id)?.prompt ?? ''
}

/** Stable UI phrases for HLD. Style supersedes its implied medium to avoid repetition. */
export function getHighLevelDirectionPhrases(direction: CanvasCreativeDirection): string[] {
  const normalized = normalizeCreativeDirection(direction)
  const style = STYLE_OPTIONS.find((option) => option.id === normalized.style)
  const medium = style?.medium ? '' : promptFor(normalized.medium, MEDIUM_OPTIONS)
  return [
    medium,
    style?.prompt ?? '',
    promptFor(normalized.whiteBalance, WHITE_BALANCE_OPTIONS),
    promptFor(normalized.composition, COMPOSITION_OPTIONS),
  ].filter(Boolean)
}

export function getLightingPhrase(direction: CanvasCreativeDirection): string {
  const normalized = normalizeCreativeDirection(direction)
  return promptFor(normalized.lighting, LIGHTING_OPTIONS)
}

export function getStyleRequiredMedium(
  style: CreativeStylePreset,
): Exclude<CreativeMedium, 'auto'> | undefined {
  return STYLE_OPTIONS.find((option) => option.id === style)?.medium
}
