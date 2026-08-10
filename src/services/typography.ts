import type { ElementStyle } from '@/types'

export type TypographyKey =
  | 'typefaceCategory'
  | 'textWeight'
  | 'textCase'
  | 'letterSpacing'
  | 'textOrientation'
  | 'textEffect'

export const TYPOGRAPHY_PRESET_STYLE_KEYS = [
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'textAlign',
  'typefaceCategory',
  'textWeight',
  'textCase',
  'letterSpacing',
  'textOrientation',
  'textEffect',
] as const satisfies readonly (keyof ElementStyle)[]

export type TypographyPresetStyleKey = (typeof TYPOGRAPHY_PRESET_STYLE_KEYS)[number]
export type TypographyPresetStyle = Required<Pick<ElementStyle, TypographyPresetStyleKey>>

export interface TypographyPreset {
  id: string
  label: string
  description: string
  sample: string
  style: TypographyPresetStyle
}

interface TypographyOption {
  id: string
  label: string
  prompt: string
}

const option = (id: string, label: string, prompt = id): TypographyOption => ({
  id,
  label,
  prompt,
})

export const TYPEFACE_OPTIONS = [
  option('', 'Auto', 'Let the bundled System Prompt decide'),
  option('sans-serif', 'Sans serif'),
  option('serif', 'Serif'),
  option('display', 'Display'),
  option('script', 'Script'),
  option('monospace', 'Monospace'),
  option('blackletter display type', 'Blackletter'),
  option('copperplate calligraphy script', 'Copperplate'),
  option('pixelated blocky', 'Pixelated'),
  option('hand-drawn marker', 'Hand-drawn'),
] as const

export const TEXT_WEIGHT_OPTIONS = [
  option('', 'Auto', 'Let the bundled System Prompt decide'),
  option('hairline', 'Hairline'),
  option('light', 'Light'),
  option('regular', 'Regular'),
  option('medium', 'Medium'),
  option('bold', 'Bold'),
  option('extra-bold', 'Extra bold'),
  option('heavy condensed', 'Heavy condensed'),
] as const

export const TEXT_CASE_OPTIONS = [
  option('', 'Original', 'Preserve the entered letter case'),
  option('uppercase', 'Uppercase'),
  option('lowercase', 'Lowercase'),
] as const

export const LETTER_SPACING_OPTIONS = [
  option('', 'Auto', 'Let the bundled System Prompt decide'),
  option('tight tracking', 'Tight'),
  option('tracked caps', 'Tracked caps'),
  option('wide letter-spacing', 'Wide'),
] as const

export const TEXT_ORIENTATION_OPTIONS = [
  option('', 'Auto', 'Let the bundled System Prompt decide'),
  option('horizontal', 'Horizontal'),
  option('vertical, reading top-to-bottom', 'Vertical'),
  option('stacked vertically', 'Stacked'),
  option('diagonally', 'Diagonal'),
  option('tilted slightly off-axis clockwise', 'Tilted'),
] as const

export const TEXT_EFFECT_OPTIONS = [
  option('', 'None', 'No typography effect'),
  option('distressed or textured appearance', 'Distressed'),
  option('rough bleed edges', 'Rough bleed'),
  option('riso offset shadow', 'Riso shadow'),
  option('faint scanline shimmer', 'Scanline'),
  option('rough ink texture', 'Rough ink'),
  option('dry-brush gaps', 'Dry brush'),
  option('drop-shadow offset to the lower-right', 'Drop shadow'),
] as const

export const TYPOGRAPHY_OPTIONS: Record<TypographyKey, readonly TypographyOption[]> = {
  typefaceCategory: TYPEFACE_OPTIONS,
  textWeight: TEXT_WEIGHT_OPTIONS,
  textCase: TEXT_CASE_OPTIONS,
  letterSpacing: LETTER_SPACING_OPTIONS,
  textOrientation: TEXT_ORIENTATION_OPTIONS,
  textEffect: TEXT_EFFECT_OPTIONS,
}

export const DEFAULT_TYPOGRAPHY: Pick<ElementStyle, TypographyKey> = {
  typefaceCategory: '',
  textWeight: '',
  textCase: '',
  letterSpacing: '',
  textOrientation: '',
  textEffect: '',
}

export const TYPOGRAPHY_PRESETS: readonly TypographyPreset[] = [
  {
    id: 'hero-bold-center',
    label: 'Hero Bold Center',
    description: 'High-impact centered headline with tight uppercase tracking.',
    sample: 'CREATE',
    style: {
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 72,
      fontWeight: 800,
      fontStyle: 'normal',
      textAlign: 'center',
      typefaceCategory: 'display',
      textWeight: 'extra-bold',
      textCase: 'uppercase',
      letterSpacing: 'tight tracking',
      textOrientation: 'horizontal',
      textEffect: '',
    },
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Serif',
    description: 'Refined magazine title with an expressive serif voice.',
    sample: 'Editorial',
    style: {
      fontFamily: 'Georgia, Times New Roman, serif',
      fontSize: 52,
      fontWeight: 500,
      fontStyle: 'italic',
      textAlign: 'left',
      typefaceCategory: 'serif',
      textWeight: 'medium',
      textCase: '',
      letterSpacing: '',
      textOrientation: 'horizontal',
      textEffect: '',
    },
  },
  {
    id: 'modern-sans',
    label: 'Modern Sans',
    description: 'Neutral, confident sans serif for contemporary layouts.',
    sample: 'New Form',
    style: {
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 44,
      fontWeight: 500,
      fontStyle: 'normal',
      textAlign: 'left',
      typefaceCategory: 'sans-serif',
      textWeight: 'medium',
      textCase: '',
      letterSpacing: '',
      textOrientation: 'horizontal',
      textEffect: '',
    },
  },
  {
    id: 'condensed-poster',
    label: 'Condensed Poster',
    description: 'Dense, oversized display lettering for poster headlines.',
    sample: 'POSTER',
    style: {
      fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
      fontSize: 64,
      fontWeight: 800,
      fontStyle: 'normal',
      textAlign: 'center',
      typefaceCategory: 'display',
      textWeight: 'heavy condensed',
      textCase: 'uppercase',
      letterSpacing: 'tight tracking',
      textOrientation: 'horizontal',
      textEffect: '',
    },
  },
  {
    id: 'mono-label',
    label: 'Mono Label',
    description: 'Technical label with tracked, highly legible characters.',
    sample: 'REF 04—26',
    style: {
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      fontSize: 22,
      fontWeight: 600,
      fontStyle: 'normal',
      textAlign: 'left',
      typefaceCategory: 'monospace',
      textWeight: 'medium',
      textCase: 'uppercase',
      letterSpacing: 'tracked caps',
      textOrientation: 'horizontal',
      textEffect: '',
    },
  },
  {
    id: 'script-accent',
    label: 'Script Accent',
    description: 'Handwritten accent for signatures and expressive callouts.',
    sample: 'Made with care',
    style: {
      fontFamily: 'Brush Script MT, Segoe Script, cursive',
      fontSize: 48,
      fontWeight: 400,
      fontStyle: 'italic',
      textAlign: 'center',
      typefaceCategory: 'script',
      textWeight: 'regular',
      textCase: '',
      letterSpacing: '',
      textOrientation: 'horizontal',
      textEffect: 'dry-brush gaps',
    },
  },
  {
    id: 'minimal-caption',
    label: 'Minimal Caption',
    description: 'Quiet supporting copy with open spacing and a light weight.',
    sample: 'A quiet detail',
    style: {
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 16,
      fontWeight: 300,
      fontStyle: 'normal',
      textAlign: 'center',
      typefaceCategory: 'sans-serif',
      textWeight: 'light',
      textCase: '',
      letterSpacing: 'wide letter-spacing',
      textOrientation: 'horizontal',
      textEffect: '',
    },
  },
  {
    id: 'vertical-display',
    label: 'Vertical Display',
    description: 'Top-to-bottom title treatment for narrow compositions.',
    sample: 'VERTICAL',
    style: {
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 38,
      fontWeight: 700,
      fontStyle: 'normal',
      textAlign: 'center',
      typefaceCategory: 'display',
      textWeight: 'bold',
      textCase: 'uppercase',
      letterSpacing: 'tracked caps',
      textOrientation: 'vertical, reading top-to-bottom',
      textEffect: '',
    },
  },
  {
    id: 'blackletter-emblem',
    label: 'Blackletter Emblem',
    description: 'Historic emblem lettering with a tactile ink finish.',
    sample: 'Atelier',
    style: {
      fontFamily: 'Old English Text MT, UnifrakturCook, Georgia, serif',
      fontSize: 50,
      fontWeight: 700,
      fontStyle: 'normal',
      textAlign: 'center',
      typefaceCategory: 'blackletter display type',
      textWeight: 'bold',
      textCase: '',
      letterSpacing: 'tight tracking',
      textOrientation: 'horizontal',
      textEffect: 'rough ink texture',
    },
  },
  {
    id: 'riso-promo',
    label: 'Riso Promo',
    description: 'Playful promotional display with a vivid offset shadow.',
    sample: 'ON SALE',
    style: {
      fontFamily: 'Arial Black, Inter, ui-sans-serif, sans-serif',
      fontSize: 56,
      fontWeight: 800,
      fontStyle: 'normal',
      textAlign: 'center',
      typefaceCategory: 'display',
      textWeight: 'extra-bold',
      textCase: 'uppercase',
      letterSpacing: 'tight tracking',
      textOrientation: 'horizontal',
      textEffect: 'riso offset shadow',
    },
  },
] as const

export function matchesTypographyPreset(
  style: Partial<ElementStyle>,
  preset: TypographyPreset,
): boolean {
  return TYPOGRAPHY_PRESET_STYLE_KEYS.every((key) => (style[key] ?? '') === preset.style[key])
}

export function normalizeElementTypography(
  style: Partial<ElementStyle> | null | undefined,
): Pick<ElementStyle, TypographyKey> {
  return Object.fromEntries(
    (Object.keys(TYPOGRAPHY_OPTIONS) as TypographyKey[]).map((key) => {
      const value = typeof style?.[key] === 'string' ? style[key] : ''
      const valid = TYPOGRAPHY_OPTIONS[key].some((item) => item.id === value)
      return [key, valid ? value : '']
    }),
  ) as Pick<ElementStyle, TypographyKey>
}
