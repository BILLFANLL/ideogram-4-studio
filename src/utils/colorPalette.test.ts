import { describe, expect, it } from 'vitest'

import { createCanvasElement } from '@/store/canvasStore'

import {
  MAX_ELEMENT_PALETTE_COLORS,
  normalizeElementColorPalette,
  normalizeHexColor,
} from './colorPalette'

describe('element color palette', () => {
  it('normalizes full and shorthand colors to uppercase #RRGGBB', () => {
    expect(normalizeHexColor('#1b3a5c')).toBe('#1B3A5C')
    expect(normalizeHexColor('e6b422')).toBe('#E6B422')
    expect(normalizeHexColor('#abc')).toBe('#AABBCC')
    expect(normalizeHexColor('not-a-color')).toBeNull()
  })

  it('removes invalid and duplicate values and caps the palette at five', () => {
    const palette = normalizeElementColorPalette([
      '#111111',
      '#222222',
      '#111',
      '#333333',
      'invalid',
      '#444444',
      '#555555',
      '#666666',
    ])

    expect(palette).toEqual(['#111111', '#222222', '#333333', '#444444', '#555555'])
    expect(palette).toHaveLength(MAX_ELEMENT_PALETTE_COLORS)
  })

  it('normalizes supported element styles and drops unsupported style conditioning', () => {
    const text = createCanvasElement('text-region', 0, {
      style: {
        colorPalette: ['#1b3a5c', 'invalid'],
        typefaceCategory: 'blackletter display type',
        textWeight: 'extra-bold',
      },
    })
    const image = createCanvasElement('image-region', 0, {
      style: { textEffect: 'riso offset shadow' },
    })
    const background = createCanvasElement('background', 0, {
      style: { colorPalette: ['#C0392B'] },
    })

    expect(text.style).toMatchObject({
      colorPalette: ['#1B3A5C'],
      typefaceCategory: 'blackletter display type',
      textWeight: 'extra-bold',
    })
    expect(image.style.textEffect).toBe('')
    expect(background.style.colorPalette).toEqual([])
  })
})
