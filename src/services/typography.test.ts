import { describe, expect, it } from 'vitest'

import { DEFAULT_CREATIVE_DIRECTION } from '@/services/creativeDirection'
import { TYPOGRAPHY_OPTIONS, TYPOGRAPHY_PRESETS, type TypographyKey } from '@/services/typography'
import type { CanvasDocument, CanvasElement, ElementStyle } from '@/types'
import { compilePrompt } from '@/utils/PromptCompiler'
import { typographyPreviewStyle } from '@/utils/typographyPreview'

const BASE_STYLE: ElementStyle = {
  fill: 'transparent',
  stroke: 'transparent',
  strokeWidth: 0,
  borderRadius: 0,
  fontFamily: 'Inter, sans-serif',
  fontSize: 48,
  fontWeight: 400,
  fontStyle: 'normal',
  textAlign: 'left',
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

function textCanvas(style: ElementStyle): CanvasDocument {
  const element: CanvasElement = {
    id: 'headline',
    name: 'Headline',
    type: 'text-region',
    bbox: { x: 100, y: 100, width: 800, height: 240 },
    rotation: 0,
    opacity: 1,
    zIndex: 1,
    visible: true,
    locked: false,
    prompt: 'Primary campaign headline',
    negativePrompt: '',
    text: 'CREATE',
    style,
    weight: 1,
    seed: 0,
  }

  return {
    id: 'typography-canvas',
    name: 'Typography test',
    width: 1200,
    height: 800,
    format: { aspect_ratio: '3:2 (Photo)', megapixels: 0.9, multiple: 8 },
    creativeDirection: { ...DEFAULT_CREATIVE_DIRECTION },
    background: '#111111',
    viewport: {
      zoom: 1,
      pan: { x: 0, y: 0 },
      showGrid: true,
      showGuides: true,
      snapToGrid: true,
      gridSize: 8,
    },
    updatedAt: '2026-08-06T00:00:00.000Z',
    elements: [element],
  }
}

describe('typography presets', () => {
  it('uses stable unique ids and only supported semantic option values', () => {
    const ids = TYPOGRAPHY_PRESETS.map((preset) => preset.id)
    expect(new Set(ids).size).toBe(ids.length)

    const optionEntries = Object.entries(TYPOGRAPHY_OPTIONS) as [
      TypographyKey,
      (typeof TYPOGRAPHY_OPTIONS)[TypographyKey],
    ][]
    for (const preset of TYPOGRAPHY_PRESETS) {
      for (const [key, options] of optionEntries) {
        expect(
          options.map((option) => option.id),
          `${preset.id}.${key} must use a TYPOGRAPHY_OPTIONS value`,
        ).toContain(preset.style[key])
      }
    }
  })

  it('keeps the Hero Bold Center preset bold and center aligned', () => {
    const preset = TYPOGRAPHY_PRESETS.find((candidate) => candidate.id === 'hero-bold-center')
    expect(preset).toBeDefined()
    expect(preset?.style.fontWeight).toBeGreaterThanOrEqual(700)
    expect(preset?.style.textWeight).toMatch(/bold/)
    expect(preset?.style.textAlign).toBe('center')
  })

  it('carries the Hero Bold Center semantics into the compiled text description', () => {
    const preset = TYPOGRAPHY_PRESETS.find((candidate) => candidate.id === 'hero-bold-center')
    expect(preset).toBeDefined()
    if (!preset) return

    const compiled = compilePrompt(textCanvas({ ...BASE_STYLE, ...preset.style }))
    const text = compiled.compositional_deconstruction.elements.find(
      (element) => element.type === 'text',
    )

    expect(text?.desc).toMatch(/\b(?:extra-)?bold\b/i)
    expect(text?.desc).toContain('center-aligned')
  })

  it('maps semantic case, alignment, weight and orientation to preview CSS', () => {
    const preview = typographyPreviewStyle({
      ...BASE_STYLE,
      fontWeight: 700,
      textAlign: 'center',
      textWeight: 'bold',
      textCase: 'uppercase',
      textOrientation: 'vertical, reading top-to-bottom',
    })

    expect(preview).toMatchObject({
      fontWeight: 700,
      textAlign: 'center',
      textTransform: 'uppercase',
      writingMode: 'vertical-rl',
      textOrientation: 'mixed',
    })
  })
})
