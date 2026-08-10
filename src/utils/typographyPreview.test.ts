import { describe, expect, it } from 'vitest'

import type { ElementStyle } from '@/types'

import { typographyPreviewStyle } from './typographyPreview'

const baseStyle: ElementStyle = {
  fill: '#000000',
  stroke: '#FFFFFF',
  strokeWidth: 1,
  borderRadius: 0,
  fontFamily: 'Inter',
  fontSize: 48,
  fontWeight: 600,
  fontStyle: 'normal',
  textAlign: 'center',
  color: '#FFFFFF',
  visualDescription: '',
  colorPalette: [],
  typefaceCategory: '',
  textWeight: '',
  textCase: '',
  letterSpacing: '',
  textOrientation: '',
  textEffect: '',
}

describe('typographyPreviewStyle', () => {
  it('maps semantic typography and vertical flow to CSS', () => {
    const result = typographyPreviewStyle({
      ...baseStyle,
      typefaceCategory: 'copperplate calligraphy script',
      textWeight: 'extra-bold',
      fontStyle: 'italic',
      textAlign: 'right',
      textCase: 'uppercase',
      letterSpacing: 'wide letter-spacing',
      textOrientation: 'vertical, reading top-to-bottom',
    })

    expect(result).toMatchObject({
      color: '#FFFFFF',
      fontFamily: 'Copperplate, cursive',
      fontSize: 48,
      fontWeight: 800,
      fontStyle: 'italic',
      textAlign: 'right',
      textTransform: 'uppercase',
      letterSpacing: '0.18em',
      writingMode: 'vertical-rl',
      textOrientation: 'mixed',
    })
  })

  it('uses numeric fallbacks, scales preview size, and maps directional transforms', () => {
    const result = typographyPreviewStyle(
      {
        ...baseStyle,
        fontSize: 72,
        fontWeight: 650,
        textOrientation: 'diagonally',
      },
      { fontScale: 1 / 3, minFontSize: 8, maxFontSize: 20 },
    )

    expect(result.fontSize).toBe(20)
    expect(result.fontWeight).toBe(650)
    expect(result.transform).toBe('rotate(-18deg)')
  })

  it('keeps an explicit template font stack instead of replacing it with its category', () => {
    const result = typographyPreviewStyle({
      ...baseStyle,
      fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif',
      typefaceCategory: 'display',
    })

    expect(result.fontFamily).toBe('Impact, Haettenschweiler, Arial Narrow Bold, sans-serif')
  })

  it('stacks upright glyphs and uses an element palette for the riso shadow', () => {
    const result = typographyPreviewStyle({
      ...baseStyle,
      colorPalette: ['#1B3A5C', '#E6B422'],
      textOrientation: 'stacked vertically',
      textEffect: 'riso offset shadow',
    })

    expect(result).toMatchObject({
      writingMode: 'vertical-rl',
      textOrientation: 'upright',
      wordBreak: 'break-all',
      textShadow: '3px 2px 0 #E6B422',
    })
  })
})
