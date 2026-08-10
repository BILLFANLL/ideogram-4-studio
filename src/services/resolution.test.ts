import { describe, expect, it } from 'vitest'
import {
  RESOLUTION_ASPECT_RATIOS,
  VERIFIED_RESOLUTION_SCHEMA,
  calculateResolution,
  inferResolutionSelection,
  normalizeResolutionSelection,
  parseResolutionSchema,
  pythonRoundTiesToEven,
  validateResolutionSelection,
} from './resolution'

const liveObjectInfo = {
  ResolutionSelector: {
    input: {
      required: {
        aspect_ratio: [
          'COMBO',
          {
            default: '1:1 (Square)',
            multiselect: false,
            options: RESOLUTION_ASPECT_RATIOS.map(({ value }) => value),
            tooltip: 'Live ratio tooltip',
          },
        ],
        megapixels: [
          'FLOAT',
          { default: 1, min: 0.1, max: 16, step: 0.1, tooltip: 'Live MP tooltip' },
        ],
        multiple: ['INT', { default: 8, min: 8, max: 128, step: 4, advanced: true }],
      },
    },
  },
}

describe('verified ResolutionSelector schema', () => {
  it('exposes the exact API choices and numeric constraints', () => {
    expect(VERIFIED_RESOLUTION_SCHEMA.aspect_ratio.options).toEqual([
      '1:1 (Square)',
      '2:3 (Portrait Photo)',
      '3:2 (Photo)',
      '3:4 (Portrait Standard)',
      '4:3 (Standard)',
      '9:16 (Portrait Widescreen)',
      '16:9 (Widescreen)',
      '21:9 (Ultrawide)',
    ])
    expect(VERIFIED_RESOLUTION_SCHEMA.aspect_ratio.default).toBe('1:1 (Square)')
    expect(VERIFIED_RESOLUTION_SCHEMA.megapixels).toMatchObject({
      type: 'FLOAT',
      default: 1,
      min: 0.1,
      max: 16,
      step: 0.1,
    })
    expect(VERIFIED_RESOLUTION_SCHEMA.multiple).toMatchObject({
      type: 'INT',
      default: 8,
      min: 8,
      max: 128,
      step: 4,
      advanced: true,
    })
  })
})

describe('object_info parsing', () => {
  it('accepts a valid live response and preserves live metadata', () => {
    const parsed = parseResolutionSchema(liveObjectInfo)
    expect(parsed.source).toBe('object_info')
    expect(parsed.aspect_ratio.tooltip).toBe('Live ratio tooltip')
    expect(parsed.megapixels.tooltip).toBe('Live MP tooltip')
    expect(parsed.multiple.tooltip).toBe(VERIFIED_RESOLUTION_SCHEMA.multiple.tooltip)
  })

  it('falls back atomically when any required field is malformed', () => {
    const malformed = structuredClone(liveObjectInfo)
    const metadata = malformed.ResolutionSelector.input.required
      .aspect_ratio[1] as unknown as Record<string, unknown>
    metadata.default = 'freeform'
    metadata.options = ['freeform']
    expect(parseResolutionSchema(malformed)).toBe(VERIFIED_RESOLUTION_SCHEMA)
    expect(parseResolutionSchema(null)).toBe(VERIFIED_RESOLUTION_SCHEMA)
  })
})

describe('official dimension calculation', () => {
  it('normalizes form values to API steps and rejects off-grid workflow values', () => {
    expect(
      normalizeResolutionSelection({
        aspect_ratio: '9:16 (Portrait Widescreen)',
        megapixels: 1.06,
        multiple: 11,
      }),
    ).toEqual({
      aspect_ratio: '9:16 (Portrait Widescreen)',
      megapixels: 1.1,
      multiple: 12,
    })
    expect(() =>
      validateResolutionSelection({
        aspect_ratio: '1:1 (Square)',
        megapixels: 16.1,
        multiple: 8,
      }),
    ).toThrow(RangeError)
  })

  it('uses Python ties-to-even rounding', () => {
    expect([-2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map(pythonRoundTiesToEven)).toEqual([
      -2, -2, 0, 0, 2, 2, 4,
    ])
    expect(pythonRoundTiesToEven(2.5000000000000004)).toBe(3)
  })

  it.each([
    ['1:1 (Square)', 1024, 1024, 1024, 1024],
    ['2:3 (Portrait Photo)', 840, 1256, 848, 1264],
    ['3:2 (Photo)', 1256, 840, 1264, 848],
    ['3:4 (Portrait Standard)', 888, 1184, 896, 1184],
    ['4:3 (Standard)', 1184, 888, 1184, 896],
    ['9:16 (Portrait Widescreen)', 768, 1368, 768, 1376],
    ['16:9 (Widescreen)', 1368, 768, 1376, 768],
    ['21:9 (Ultrawide)', 1568, 672, 1568, 672],
  ] as const)('%s at 1 MP', (aspectRatio, rawWidth, rawHeight, width, height) => {
    expect(calculateResolution({ aspect_ratio: aspectRatio, megapixels: 1, multiple: 8 })).toEqual({
      raw: { width: rawWidth, height: rawHeight },
      effective: { width, height },
    })
  })
})

describe('legacy dimension inference', () => {
  it('recovers exact effective presets with multiple fixed at eight', () => {
    expect(inferResolutionSelection(768, 1376)).toEqual({
      aspect_ratio: '9:16 (Portrait Widescreen)',
      megapixels: 1,
      multiple: 8,
    })
    expect(inferResolutionSelection(1200, 800)).toEqual({
      aspect_ratio: '3:2 (Photo)',
      megapixels: 0.9,
      multiple: 8,
    })
  })

  it('rejects invalid legacy dimensions', () => {
    expect(() => inferResolutionSelection(0, 1024)).toThrow(RangeError)
    expect(() => inferResolutionSelection(Number.NaN, 1024)).toThrow(RangeError)
  })
})
