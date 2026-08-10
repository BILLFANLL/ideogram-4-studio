import type { CSSProperties } from 'react'

import type { ElementStyle } from '@/types'

interface TypographyPreviewOptions {
  fontScale?: number
  minFontSize?: number
  maxFontSize?: number
}

const WEIGHT_VALUES: Record<string, number> = {
  hairline: 100,
  light: 300,
  regular: 400,
  medium: 500,
  bold: 700,
  'extra-bold': 800,
  'heavy condensed': 800,
}

function fontFamily(style: ElementStyle): string {
  const configuredFamily = style.fontFamily.trim()
  const usesDefaultFamily =
    configuredFamily === '' ||
    configuredFamily === 'Inter' ||
    configuredFamily === 'Inter, sans-serif'
  if (!usesDefaultFamily) return configuredFamily

  const category = style.typefaceCategory?.trim() ?? ''
  if (category === 'serif') return 'Georgia, serif'
  if (category === 'monospace' || category === 'pixelated blocky') {
    return 'ui-monospace, SFMono-Regular, monospace'
  }
  if (category === 'script') return 'cursive'
  if (category === 'copperplate calligraphy script') return 'Copperplate, cursive'
  if (category === 'blackletter display type') return 'Georgia, Times New Roman, serif'
  if (category === 'hand-drawn marker') return 'Marker Felt, Comic Sans MS, cursive'
  if (category === 'sans-serif' || category === 'display') return 'Inter, sans-serif'
  return style.fontFamily.trim() || 'Inter, sans-serif'
}

function fontSize(style: ElementStyle, options: TypographyPreviewOptions): number {
  const source = Number.isFinite(style.fontSize) ? Math.max(1, style.fontSize) : 16
  const scaled = source * (options.fontScale ?? 1)
  return Math.min(options.maxFontSize ?? Infinity, Math.max(options.minFontSize ?? 1, scaled))
}

function letterSpacing(value: string | undefined): CSSProperties['letterSpacing'] {
  if (value === 'tight tracking') return '-0.04em'
  if (value === 'tracked caps') return '0.12em'
  if (value === 'wide letter-spacing') return '0.18em'
  return undefined
}

function orientationStyle(value: string | undefined): CSSProperties {
  if (value === 'vertical, reading top-to-bottom') {
    return { writingMode: 'vertical-rl', textOrientation: 'mixed' }
  }
  if (value === 'stacked vertically') {
    return { writingMode: 'vertical-rl', textOrientation: 'upright', wordBreak: 'break-all' }
  }
  if (value === 'diagonally') return { transform: 'rotate(-18deg)' }
  if (value?.includes('clockwise')) return { transform: 'rotate(7deg)' }
  return { writingMode: 'horizontal-tb' }
}

function effectStyle(style: ElementStyle): CSSProperties {
  const accent = style.colorPalette?.[1] ?? style.colorPalette?.[0] ?? '#EF4444'
  const effects: Record<string, CSSProperties> = {
    'distressed or textured appearance': {
      textShadow: '1px 0 rgba(255,255,255,.22), -1px 0 rgba(0,0,0,.28)',
    },
    'rough bleed edges': { textShadow: '0 0 2px currentColor' },
    'riso offset shadow': { textShadow: `3px 2px 0 ${accent}` },
    'faint scanline shimmer': { textShadow: '0 1px 0 rgba(255,255,255,.35)' },
    'rough ink texture': { textShadow: '1px 1px 1px rgba(0,0,0,.8)' },
    'dry-brush gaps': { textShadow: '-1px 0 rgba(0,0,0,.38)' },
    'drop-shadow offset to the lower-right': { textShadow: '3px 3px 2px rgba(0,0,0,.72)' },
  }
  return effects[style.textEffect?.trim() ?? ''] ?? {}
}

/** Maps Ideogram typography descriptors to a deterministic visual approximation. */
export function typographyPreviewStyle(
  style: ElementStyle,
  options: TypographyPreviewOptions = {},
): CSSProperties {
  const semanticWeight = style.textWeight?.trim() ?? ''
  const numericWeight = Number.isFinite(style.fontWeight) ? style.fontWeight : 400
  return {
    color: style.color,
    fontFamily: fontFamily(style),
    fontSize: fontSize(style, options),
    fontWeight: WEIGHT_VALUES[semanticWeight] ?? numericWeight,
    fontStretch: semanticWeight === 'heavy condensed' ? 'condensed' : undefined,
    fontStyle: style.fontStyle,
    textAlign: style.textAlign,
    textTransform:
      style.textCase === 'uppercase' || style.textCase === 'all caps'
        ? 'uppercase'
        : style.textCase === 'lowercase'
          ? 'lowercase'
          : 'none',
    letterSpacing: letterSpacing(style.letterSpacing),
    transformOrigin: 'center',
    ...orientationStyle(style.textOrientation),
    ...effectStyle(style),
  }
}
