import { describe, expect, it } from 'vitest'
import workflowTemplate from '@/assets/ideogram4-workflow.json'
import type { CanvasDocument, CanvasElement, StructuredPrompt } from '@/types'
import {
  IDEOGRAM4_SYSTEM_PROMPT,
  renderIdeogramSystemPrompt,
  serializeStructuredPrompt,
} from '@/services/prompt'
import { buildIdeogramWorkflow } from '@/services/workflow'
import { DEFAULT_CREATIVE_DIRECTION } from '@/services/creativeDirection'
import { compilePrompt } from './PromptCompiler'

const style: CanvasElement['style'] = {
  fill: '#ffffff',
  stroke: '#000000',
  strokeWidth: 0,
  borderRadius: 0,
  fontFamily: 'Inter',
  fontSize: 48,
  fontWeight: 700,
  fontStyle: 'normal',
  textAlign: 'center',
  color: '#ffffff',
  visualDescription: '',
  colorPalette: [],
}

function element(overrides: Partial<CanvasElement>): CanvasElement {
  return {
    id: 'element',
    name: 'Region',
    type: 'image-region',
    bbox: { x: 0, y: 0, width: 100, height: 100 },
    rotation: 0,
    opacity: 1,
    zIndex: 0,
    visible: true,
    locked: false,
    prompt: '',
    negativePrompt: '',
    text: '',
    style,
    weight: 1,
    seed: 0,
    ...overrides,
  }
}

function canvas(): CanvasDocument {
  return {
    id: 'canvas',
    name: 'Campaign',
    width: 1200,
    height: 800,
    format: {
      aspect_ratio: '3:2 (Photo)',
      megapixels: 0.9,
      multiple: 8,
    },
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
    updatedAt: '2026-08-05T00:00:00.000Z',
    elements: [
      element({
        id: 'text',
        type: 'text-region',
        text: 'SALE\n50%',
        prompt: 'Large sale headline',
        bbox: { x: 0, y: 640, width: 1200, height: 160 },
        zIndex: 5,
      }),
      element({
        id: 'subject',
        prompt: 'Red running shoe',
        bbox: { x: 120, y: 80, width: 600, height: 400 },
        zIndex: 2,
      }),
      element({ id: 'background', type: 'background', prompt: 'Dark seamless studio', zIndex: 0 }),
      element({ id: 'hidden', prompt: 'Must not appear', visible: false, zIndex: 3 }),
    ],
  }
}

describe('PromptCompiler', () => {
  it('emits the exact schema, layer order and normalized yxyx bboxes', () => {
    const compiled = compilePrompt(canvas())
    expect(Object.keys(compiled)).toEqual([
      'high_level_description',
      'compositional_deconstruction',
    ])
    expect(Object.keys(compiled.compositional_deconstruction)).toEqual(['background', 'elements'])
    expect(compiled.compositional_deconstruction.background).toContain('Dark seamless studio')
    expect(compiled.compositional_deconstruction.elements).toHaveLength(2)
    expect(compiled.compositional_deconstruction.elements[0]).toMatchObject({
      type: 'obj',
      bbox: [100, 100, 600, 600],
      desc: 'Red running shoe',
    })
    expect(compiled.compositional_deconstruction.elements[1]).toMatchObject({
      type: 'text',
      bbox: [800, 0, 1000, 1000],
      text: 'SALE\n50%',
    })
    expect(compiled.high_level_description).not.toContain('Must not appear')
  })

  it('emits a photo style block in strict official order and normalizes palettes', () => {
    const input = canvas()
    input.creativeDirection = {
      ...input.creativeDirection,
      medium: 'photograph',
      aesthetics: ['cinematic', 'serene'],
      lighting: 'diffused-daylight',
      whiteBalance: 'cool-neutral-white-balance',
      photo: {
        shot: 'medium shot',
        viewpoint: 'eye-level',
        lens: '85mm lens',
        depthOfField: 'shallow depth of field',
        film: 'Kodak Portra 400',
        custom: '',
      },
      colorPalette: ['#1b3a5c', '#abc', '#1B3A5C', 'not-a-color'],
    }
    input.elements[1] = {
      ...input.elements[1],
      style: {
        ...input.elements[1].style,
        colorPalette: ['#c0392b', '#fff', '#C0392B'],
      },
    }

    const compiled = compilePrompt(input)
    expect(Object.keys(compiled)).toEqual([
      'high_level_description',
      'style_description',
      'compositional_deconstruction',
    ])
    expect(Object.keys(compiled.style_description ?? {})).toEqual([
      'aesthetics',
      'lighting',
      'photo',
      'medium',
      'color_palette',
    ])
    expect(compiled.style_description).toMatchObject({
      aesthetics: 'cinematic, serene',
      lighting: 'diffused daylight, cool-neutral white balance',
      photo: 'medium shot, eye-level, 85mm lens, shallow depth of field, Kodak Portra 400',
      medium: 'photograph',
      color_palette: ['#1B3A5C', '#AABBCC'],
    })
    expect(compiled.compositional_deconstruction.elements[0].color_palette).toEqual([
      '#C0392B',
      '#FFFFFF',
    ])
    expect(Object.keys(compiled.compositional_deconstruction.elements[0])).toEqual([
      'type',
      'bbox',
      'desc',
      'color_palette',
    ])
  })

  it('emits art_style instead of photo for non-photographic media', () => {
    const input = canvas()
    input.creativeDirection = {
      ...input.creativeDirection,
      medium: 'graphic-design',
      aesthetics: ['minimal', 'geometric'],
      artStyle: 'flat vector design with bold outlines',
      colorPalette: ['#FFFFFF', '#0066FF'],
    }

    const styleDescription = compilePrompt(input).style_description
    expect(Object.keys(styleDescription ?? {})).toEqual([
      'aesthetics',
      'lighting',
      'medium',
      'art_style',
      'color_palette',
    ])
    expect(styleDescription).toMatchObject({
      medium: 'graphic_design',
      art_style: 'flat vector design with bold outlines',
    })
    expect(styleDescription).not.toHaveProperty('photo')
  })

  it('rejects invalid official palette and bbox values at the serialization boundary', () => {
    const invalidPalette = compilePrompt(canvas())
    invalidPalette.compositional_deconstruction.elements[0]!.color_palette = ['#ffffff']
    expect(() => serializeStructuredPrompt(invalidPalette)).toThrow(/uppercase #RRGGBB/)

    const invalidBBox = compilePrompt(canvas())
    invalidBBox.compositional_deconstruction.elements[0]!.bbox = [700, 100, 400, 600]
    expect(() => serializeStructuredPrompt(invalidBBox)).toThrow(/y1 < y2/)
  })
})

describe('Ideogram System Prompt rendering', () => {
  it('keeps the attachment unchanged and replaces only template-owned placeholders', () => {
    const originalTemplate = (
      workflowTemplate as unknown as Record<string, { inputs: { value?: string } }>
    )['134:114'].inputs.value
    const rendered = renderIdeogramSystemPrompt('Keep {{width}} literal', 1200, 800)
    expect(IDEOGRAM4_SYSTEM_PROMPT).toBe(originalTemplate)
    expect(rendered).toContain('Keep {{width}} literal')
    expect(rendered).toContain('TARGET IMAGE ASPECT RATIO: 1200:800')
    expect(IDEOGRAM4_SYSTEM_PROMPT).toBe(originalTemplate)
  })
})

describe('Ideogram workflow injection', () => {
  it('clones the attachment and changes only allowed input values', () => {
    const prompt: StructuredPrompt = compilePrompt(canvas())
    const originalSerialized = JSON.stringify(workflowTemplate)
    const workflow = buildIdeogramWorkflow(prompt, {
      width: 1200,
      height: 800,
      aspect_ratio: '3:2 (Photo)',
      megapixels: 0.9,
      multiple: 8,
      seed: 42,
      quality: 'Turbo',
    })
    const raw = workflow as Record<string, { inputs: Record<string, unknown>; class_type: string }>
    const serializedPrompt = serializeStructuredPrompt(prompt)

    expect(raw['98:24'].inputs.text).toBe(serializedPrompt)
    expect(raw['134:115'].inputs.value).toBe(serializedPrompt)
    expect(raw['134:114'].inputs.value).toBe(IDEOGRAM4_SYSTEM_PROMPT)
    expect(raw['37'].inputs.aspect_ratio).toBe('3:2 (Photo)')
    expect(raw['37'].inputs.megapixels).toBe(0.9)
    expect(raw['37'].inputs.multiple).toBe(8)
    expect(raw['98:18'].inputs.noise_seed).toBe(42)
    expect(raw['98:156'].inputs.choice).toBe('Turbo')
    expect(raw['98:156'].inputs.index).toBe(3)
    expect(Object.keys(workflow)).toEqual(Object.keys(workflowTemplate))
    expect(Object.keys(workflow).map((id) => workflow[id].class_type)).toEqual(
      Object.values(workflowTemplate).map((node) => node.class_type),
    )

    const restored = structuredClone(workflow) as typeof workflow
    const original = workflowTemplate as unknown as typeof workflow
    for (const [nodeId, inputName] of [
      ['98:24', 'text'],
      ['134:115', 'value'],
      ['37', 'aspect_ratio'],
      ['37', 'megapixels'],
      ['98:18', 'noise_seed'],
      ['98:156', 'choice'],
      ['98:156', 'index'],
    ] as const) {
      restored[nodeId].inputs[inputName] = original[nodeId].inputs[inputName]
    }
    expect(restored).toEqual(original)
    expect(JSON.stringify(workflowTemplate)).toBe(originalSerialized)
  })
})
