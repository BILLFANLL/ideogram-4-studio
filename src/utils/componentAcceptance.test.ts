import { describe, expect, it } from 'vitest'

import { ELEMENT_DEFINITIONS } from '@/components/Sidebar/elementMeta'
import { migrateCanvasComponents } from '@/services/canvasMigration'
import { COMPONENT_CAPABILITIES } from '@/services/componentCapabilities'
import {
  DEFAULT_CREATIVE_DIRECTION,
  normalizeCreativeDirection,
} from '@/services/creativeDirection'
import { parseWorkspace as parseHistoryWorkspace } from '@/services/history'
import { parseWorkspace as parseStoreWorkspace } from '@/store/workspaceStore'
import {
  IDEOGRAM_COMPONENT_TYPES,
  type CanvasDocument,
  type CanvasElement,
  type ElementType,
  type LegacyCanvasElement,
  type LegacyElementType,
} from '@/types'

import { compilePrompt, hasModelInput } from './PromptCompiler'

const style: CanvasElement['style'] = {
  fill: '#7c5cff',
  stroke: '#ffffff',
  strokeWidth: 1,
  borderRadius: 12,
  fontFamily: 'Inter',
  fontSize: 32,
  fontWeight: 700,
  fontStyle: 'normal',
  textAlign: 'center',
  color: '#ffffff',
  visualDescription: '',
  colorPalette: [],
}

function element(type: ElementType, overrides: Partial<CanvasElement> = {}): CanvasElement {
  return {
    id: `${type}-${Math.random()}`,
    name: type,
    type,
    bbox: { x: 100, y: 100, width: 300, height: 200 },
    rotation: 0,
    opacity: 1,
    zIndex: 0,
    visible: true,
    locked: false,
    prompt: '',
    negativePrompt: '',
    text: '',
    style: { ...style },
    weight: 1,
    seed: 0,
    ...overrides,
  }
}

function legacy(
  type: LegacyElementType,
  overrides: Partial<LegacyCanvasElement> = {},
): LegacyCanvasElement {
  return {
    ...element('image-region'),
    id: `legacy-${type}`,
    name: type,
    type,
    imageReference: '',
    controlNet: '',
    characterReference: '',
    ...overrides,
  }
}

function canvas(elements: CanvasElement[] = []): CanvasDocument {
  return {
    id: 'canvas',
    name: 'Untitled Studio',
    width: 1024,
    height: 1024,
    format: { aspect_ratio: '1:1 (Square)', megapixels: 1, multiple: 8 },
    creativeDirection: { ...DEFAULT_CREATIVE_DIRECTION },
    background: '#101014',
    elements: elements.map((item, zIndex) => ({ ...item, zIndex })),
    viewport: {
      zoom: 1,
      pan: { x: 0, y: 0 },
      showGrid: true,
      showGuides: true,
      snapToGrid: true,
      gridSize: 16,
    },
    updatedAt: '2026-08-05T00:00:00.000Z',
  }
}

describe('Ideogram component contract', () => {
  it('exposes exactly the seven native components in the draggable library', () => {
    const exposedTypes: readonly string[] = ELEMENT_DEFINITIONS.map(({ type }) => type)
    expect(exposedTypes).toEqual(IDEOGRAM_COMPONENT_TYPES)
    IDEOGRAM_COMPONENT_TYPES.forEach((type) => {
      expect(COMPONENT_CAPABILITIES[type].level).toBe('structured')
    })
    expect(exposedTypes).not.toContain('group')
  })

  it('maps native components to obj, text and background fields', () => {
    const result = compilePrompt(
      canvas([
        element('background', { prompt: 'Concrete studio wall' }),
        element('image-region', { prompt: 'Red running shoe' }),
        element('text-region', { text: 'MOVE FAST', prompt: 'Hero headline' }),
        element('logo', { prompt: 'Circular brand mark', text: 'NOVA' }),
        element('sticker', { prompt: 'Round price badge', text: '$7' }),
        element('shape'),
        element('frame'),
      ]),
    )

    expect(result.compositional_deconstruction.background).toContain('Concrete studio wall')
    expect(result.compositional_deconstruction.elements.map(({ type }) => type)).toEqual([
      'obj',
      'text',
      'obj',
      'text',
      'obj',
      'text',
      'obj',
      'obj',
    ])
    expect(
      result.compositional_deconstruction.elements
        .filter(({ text }) => text)
        .map(({ text }) => text),
    ).toEqual(['MOVE FAST', 'NOVA', '$7'])
  })

  it('keeps Group as an editor command while excluding it and hidden descendants from JSON', () => {
    const group = element('group', { id: 'group', visible: false })
    const hiddenChild = element('image-region', {
      id: 'hidden-child',
      parentId: group.id,
      prompt: 'Hidden red shoe',
    })
    const locked = element('image-region', { prompt: 'Locked blue shoe', locked: true })
    const result = compilePrompt(canvas([group, hiddenChild, locked]))

    expect(result.compositional_deconstruction.elements).toHaveLength(1)
    expect(result.compositional_deconstruction.elements[0]?.desc).toContain('Locked blue shoe')
    expect(result.high_level_description).not.toContain('Hidden red shoe')
  })
})

describe('retired component migration', () => {
  it('removes, archives and safely transfers legacy written guidance', () => {
    const hiddenMask = legacy('mask', { id: 'removed-parent', visible: false })
    const child = element('image-region', {
      id: 'native-child',
      parentId: hiddenMask.id,
      prompt: 'Preserved product',
    })
    const input = canvas()
    input.elements = [
      child,
      hiddenMask,
      legacy('reference-image', {
        prompt: 'Match the cobalt palette',
        imageReference: 'data:image/png;base64,AAAA',
      }),
      legacy('prompt-block', { prompt: 'Premium beverage campaign' }),
      legacy('negative-prompt-block', { negativePrompt: 'watermarks' }),
      legacy('controlnet-block', { controlNet: 'strong diagonal silhouette' }),
      legacy('image-reference-block', {
        prompt: 'Reuse product proportions',
        imageReference: 'https://example.test/reference.png',
      }),
      legacy('style-reference-block', { prompt: 'iPhone photo' }),
      legacy('character-reference-block', {
        prompt: 'Keep the same red-haired protagonist',
        characterReference: 'https://example.test/character.png',
      }),
    ] as unknown as CanvasElement[]

    const migrated = migrateCanvasComponents(input)
    const rerun = migrateCanvasComponents(migrated)

    expect(migrated.elements).toHaveLength(1)
    expect(migrated.elements[0]).toMatchObject({
      id: child.id,
      visible: false,
      parentId: undefined,
    })
    expect(migrated.legacyArchive?.removedElements).toHaveLength(8)
    expect(migrated.creativeDirection.prompt).toContain('Premium beverage campaign')
    expect(migrated.creativeDirection.prompt).toContain('Match the cobalt palette')
    expect(migrated.creativeDirection.prompt).toContain(
      'Composition guidance: strong diagonal silhouette',
    )
    expect(migrated.creativeDirection.negativePrompt).toContain('watermarks')
    expect(migrated.creativeDirection.style).toBe('iphone-photo')
    expect(JSON.stringify(migrated.creativeDirection)).not.toContain('base64')
    expect(JSON.stringify(migrated.creativeDirection)).not.toContain('example.test')
    expect(rerun).toEqual(migrated)
  })

  it('keeps unmatched style guidance when a fixed legacy style is upgraded', () => {
    const input = canvas()
    input.elements = [
      legacy('style-reference-block', { id: 'fixed-style', prompt: 'iPhone photo' }),
      legacy('style-reference-block', {
        id: 'custom-style',
        prompt: 'Muted risograph ink with rough registration',
      }),
    ] as unknown as CanvasElement[]

    const migrated = migrateCanvasComponents(input)

    expect(migrated.creativeDirection.style).toBe('iphone-photo')
    expect(migrated.creativeDirection.prompt).toContain(
      'Style direction: Muted risograph ink with rough registration',
    )
    expect(migrated.creativeDirection.prompt).not.toContain('Style direction: iPhone photo')
  })

  it('leaves current-schema prompt punctuation untouched when no migration is needed', () => {
    const input = canvas([element('image-region', { prompt: 'Ceramic bottle' })])
    input.creativeDirection.prompt = 'Premium campaign...'
    input.creativeDirection.negativePrompt = 'No watermark!'

    const migrated = migrateCanvasComponents(input)

    expect(migrated.creativeDirection.prompt).toBe('Premium campaign...')
    expect(migrated.creativeDirection.negativePrompt).toBe('No watermark!')
  })

  it('normalizes schema v1 imports identically through both public parsers', () => {
    const legacyCanvas = canvas()
    legacyCanvas.elements = [
      element('image-region', { id: 'product', prompt: 'Ceramic bottle' }),
      legacy('prompt-block', { id: 'old-prompt', prompt: 'Premium launch campaign' }),
    ] as unknown as CanvasElement[]
    const serialized = JSON.stringify({
      schemaVersion: 1,
      canvas: legacyCanvas,
      workflow: { seed: 42, quality: 'Quality' },
      history: [],
      exportedAt: '2026-08-05T00:00:00.000Z',
    })

    const fromStore = parseStoreWorkspace(serialized)
    const fromHistoryService = parseHistoryWorkspace(serialized)

    expect(fromHistoryService).toEqual(fromStore)
    expect(fromStore.schemaVersion).toBe(2)
    expect(fromStore.canvas.elements.map(({ id }) => id)).toEqual(['product'])
    expect(fromStore.canvas.legacyArchive?.removedElements.map(({ id }) => id)).toEqual([
      'old-prompt',
    ])

    const roundTripped = parseStoreWorkspace(JSON.stringify(fromStore))
    expect(roundTripped.canvas.legacyArchive).toEqual(fromStore.canvas.legacyArchive)
  })

  it('rejects malformed history through both public workspace parsers', () => {
    const serialized = JSON.stringify({
      schemaVersion: 2,
      canvas: canvas(),
      workflow: { seed: 42, quality: 'Quality' },
      history: [{ id: 'broken-record' }],
      exportedAt: '2026-08-05T00:00:00.000Z',
    })

    expect(() => parseStoreWorkspace(serialized)).toThrow()
    expect(() => parseHistoryWorkspace(serialized)).toThrow()
  })
})

describe('official Ideogram 4 prompt schema', () => {
  it('emits the photo and art style variants as mutually exclusive schema branches', () => {
    const input = canvas([
      element('image-region', { prompt: 'Layer detail that stays in elements' }),
    ])
    input.creativeDirection = {
      ...DEFAULT_CREATIVE_DIRECTION,
      prompt: 'A premium product launch centered on a sculptural perfume bottle',
      negativePrompt: 'watermarks, duplicate bottles',
      medium: 'photograph',
      style: 'iphone-photo',
      lighting: 'diffused-daylight',
      whiteBalance: 'cool-neutral-white-balance',
      composition: 'off-center',
      aesthetics: ['Cinematic', 'Minimal'],
      photo: {
        shot: 'medium shot',
        viewpoint: 'eye level',
        lens: '50mm lens',
        depthOfField: 'shallow depth of field',
        film: 'fine film grain',
        custom: '',
      },
      colorPalette: ['#D8C3A5', '#1A1A1A'],
    }
    const photoResult = compilePrompt(input)

    expect(photoResult).not.toHaveProperty('aspect_ratio')
    expect(photoResult.high_level_description).toContain(input.creativeDirection.prompt)
    expect(photoResult.high_level_description).not.toContain('Layer detail that stays in elements')
    expect(photoResult.style_description).toMatchObject({
      aesthetics: 'Cinematic, Minimal, off-center',
      photo: expect.stringContaining('medium shot'),
      medium: 'photograph',
      color_palette: ['#D8C3A5', '#1A1A1A'],
    })
    expect(photoResult.style_description).toHaveProperty('photo')
    expect(photoResult.style_description).not.toHaveProperty('art_style')

    input.creativeDirection = {
      ...DEFAULT_CREATIVE_DIRECTION,
      medium: 'illustration',
      aesthetics: ['Hand-drawn doodles'],
      artStyle: 'Flat editorial illustration with crisp ink linework.',
    }
    const artResult = compilePrompt(input)

    expect(artResult.style_description).toMatchObject({
      aesthetics: 'Hand-drawn doodles',
      medium: 'illustration',
      art_style: 'Flat editorial illustration with crisp ink linework',
    })
    expect(artResult.style_description).toHaveProperty('art_style')
    expect(artResult.style_description).not.toHaveProperty('photo')
  })

  it('caps official palettes and never attaches a palette to background', () => {
    const globalPalette = Array.from(
      { length: 18 },
      (_, index) => `#${index.toString(16).padStart(6, '0')}`,
    )
    const input = canvas([
      element('background', {
        prompt: 'Warm plaster wall',
        style: { ...style, colorPalette: ['#FF5500'] },
      }),
      element('image-region', {
        prompt: 'Sculptural ceramic bottle',
        style: {
          ...style,
          colorPalette: ['#c0392b', '#fff', '#C0392B', '#00ff00', '#0000ff', '#123456', '#654321'],
        },
      }),
    ])
    input.creativeDirection = {
      ...DEFAULT_CREATIVE_DIRECTION,
      medium: 'illustration',
      artStyle: 'Minimal geometric poster art.',
      colorPalette: globalPalette,
    }

    const result = compilePrompt(input)
    const composition = result.compositional_deconstruction as unknown as Record<string, unknown>

    expect(result.style_description?.color_palette).toHaveLength(16)
    expect(result.style_description?.color_palette?.[0]).toBe('#000000')
    expect(result.style_description?.color_palette?.[15]).toBe('#00000F')
    expect(result.compositional_deconstruction.background).toContain('Warm plaster wall')
    expect(composition).not.toHaveProperty('color_palette')
    expect(result.compositional_deconstruction.elements[0]?.color_palette).toEqual([
      '#C0392B',
      '#FFFFFF',
      '#00FF00',
      '#0000FF',
      '#123456',
    ])
  })

  it('normalizes a preset-only UI selection into valid model input', () => {
    const direction = normalizeCreativeDirection({
      ...DEFAULT_CREATIVE_DIRECTION,
      style: '35mm-film-photograph',
      aesthetics: [' Cinematic ', 'cinematic'],
      colorPalette: ['#abcdef', '#ABCDEF', 'not-a-color'],
    })
    const input = canvas()
    input.creativeDirection = direction

    expect(direction.medium).toBe('photograph')
    expect(direction.aesthetics).toEqual(['Cinematic'])
    expect(direction.colorPalette).toEqual(['#ABCDEF'])
    expect(hasModelInput(input)).toBe(true)
    expect(compilePrompt(input).style_description).toMatchObject({
      photo: expect.stringContaining('35mm film photograph'),
      medium: 'photograph',
    })
  })

  it('requires positive native content rather than exclusions or editor groups', () => {
    const input = canvas([element('group')])
    input.creativeDirection.negativePrompt = 'watermark'
    expect(hasModelInput(input)).toBe(false)
    input.creativeDirection.prompt = 'A red sneaker on a pedestal'
    expect(hasModelInput(input)).toBe(true)
  })
})
