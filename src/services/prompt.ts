import workflowTemplate from '@/assets/ideogram4-workflow.json'
import type {
  CanvasDocument,
  StructuredPrompt,
  StructuredPromptElement,
  StructuredPromptStyleDescription,
} from '@/types'
import { compilePrompt } from '@/utils/PromptCompiler'
import { MAX_ELEMENT_PALETTE_COLORS, MAX_GLOBAL_PALETTE_COLORS } from '@/utils/colorPalette'

interface TemplateNode {
  inputs?: { value?: unknown }
}

const systemPromptValue = (workflowTemplate as Record<string, TemplateNode>)['134:114']?.inputs
  ?.value

if (typeof systemPromptValue !== 'string') {
  throw new Error('The bundled Ideogram workflow does not contain its System Prompt node.')
}

/** The exact, unmodified string stored in node 134:114 of the bundled workflow. */
export const IDEOGRAM4_SYSTEM_PROMPT = systemPromptValue

const TEMPLATE_TOKEN = /\{\{(original_prompt|width|height)\}\}/g
const HEX_COLOR = /^#[0-9A-F]{6}$/
const COORDINATE_MAX = 1000

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string') throw new TypeError(`${field} must be a string.`)
  return value
}

function canonicalPalette(
  value: string[] | undefined,
  limit: number,
  field: string,
): string[] | undefined {
  if (value === undefined) return undefined
  if (
    !Array.isArray(value) ||
    value.length > limit ||
    value.some((color) => !HEX_COLOR.test(color))
  ) {
    throw new TypeError(`${field} must contain at most ${limit} uppercase #RRGGBB colors.`)
  }
  return value.length ? [...value] : undefined
}

function canonicalStyle(style: StructuredPromptStyleDescription): Record<string, unknown> {
  if (!style || typeof style !== 'object') {
    throw new TypeError('style_description must be an object.')
  }
  const hasPhoto = typeof style.photo === 'string'
  const hasArtStyle = typeof style.art_style === 'string'
  if (hasPhoto === hasArtStyle) {
    throw new TypeError('style_description must contain exactly one of photo or art_style.')
  }
  const colorPalette = canonicalPalette(
    style.color_palette,
    MAX_GLOBAL_PALETTE_COLORS,
    'style_description.color_palette',
  )
  const aesthetics = requiredString(style.aesthetics, 'style_description.aesthetics')
  const lighting = requiredString(style.lighting, 'style_description.lighting')
  const medium = requiredString(style.medium, 'style_description.medium')
  if (hasPhoto) {
    return {
      aesthetics,
      lighting,
      photo: requiredString(style.photo, 'style_description.photo'),
      medium,
      ...(colorPalette ? { color_palette: colorPalette } : {}),
    }
  }
  return {
    aesthetics,
    lighting,
    medium,
    art_style: requiredString(style.art_style, 'style_description.art_style'),
    ...(colorPalette ? { color_palette: colorPalette } : {}),
  }
}

function canonicalBBox(value: unknown, field: string): [number, number, number, number] {
  if (
    !Array.isArray(value) ||
    value.length !== 4 ||
    value.some(
      (coordinate) =>
        !Number.isInteger(coordinate) || coordinate < 0 || coordinate > COORDINATE_MAX,
    )
  ) {
    throw new TypeError(`${field} must contain four integers in the 0–1000 range.`)
  }
  const [y1, x1, y2, x2] = value as [number, number, number, number]
  if (y1 >= y2 || x1 >= x2) {
    throw new RangeError(`${field} must satisfy y1 < y2 and x1 < x2.`)
  }
  return [y1, x1, y2, x2]
}

function canonicalElement(element: StructuredPromptElement): Record<string, unknown> {
  if (
    !element ||
    typeof element !== 'object' ||
    (element.type !== 'obj' && element.type !== 'text')
  ) {
    throw new TypeError('Each Structured Prompt element must have type obj or text.')
  }
  const base: Record<string, unknown> = { type: element.type }
  if (element.bbox !== undefined) {
    base.bbox = canonicalBBox(element.bbox, 'compositional_deconstruction.elements[].bbox')
  }
  if (element.type === 'text') {
    base.text = requiredString(element.text, 'compositional_deconstruction.elements[].text')
  }
  base.desc = requiredString(element.desc, 'compositional_deconstruction.elements[].desc')
  const colorPalette = canonicalPalette(
    element.color_palette,
    MAX_ELEMENT_PALETTE_COLORS,
    'compositional_deconstruction.elements[].color_palette',
  )
  if (colorPalette) base.color_palette = colorPalette
  return base
}

/** Serializes with the strict key order documented by Ideogram 4's official caption schema. */
export function serializeStructuredPrompt(prompt: StructuredPrompt, pretty = false): string {
  if (!prompt || typeof prompt !== 'object') {
    throw new TypeError('Structured Prompt must be an object.')
  }
  const composition = prompt.compositional_deconstruction
  if (!composition || typeof composition !== 'object' || !Array.isArray(composition.elements)) {
    throw new TypeError(
      'Structured Prompt compositional_deconstruction must contain background and elements.',
    )
  }
  const canonical: Record<string, unknown> = {
    high_level_description: requiredString(prompt.high_level_description, 'high_level_description'),
    ...(prompt.style_description
      ? { style_description: canonicalStyle(prompt.style_description) }
      : {}),
    compositional_deconstruction: {
      background: requiredString(composition.background, 'compositional_deconstruction.background'),
      elements: composition.elements.map(canonicalElement),
    },
  }
  return JSON.stringify(canonical, null, pretty ? 2 : undefined)
}

/**
 * Renders a copy for preview without ever mutating the bundled template.
 * A single regex pass prevents placeholder-like text inside originalPrompt from being replaced.
 */
export function renderIdeogramSystemPrompt(
  originalPrompt: string,
  width: number,
  height: number,
): string {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new RangeError('Prompt dimensions must be positive finite numbers.')
  }
  const replacements: Record<'original_prompt' | 'width' | 'height', string> = {
    original_prompt: originalPrompt,
    width: String(Math.round(width)),
    height: String(Math.round(height)),
  }
  return IDEOGRAM4_SYSTEM_PROMPT.replace(
    TEMPLATE_TOKEN,
    (_, key: keyof typeof replacements) => replacements[key],
  )
}

export interface PromptArtifacts {
  structuredPrompt: StructuredPrompt
  rawPrompt: string
  jsonPrompt: string
  renderedPrompt: string
}

/** Builds all three Prompt Preview representations from one immutable canvas snapshot. */
export function buildPromptArtifacts(canvas: CanvasDocument): PromptArtifacts {
  const structuredPrompt = compilePrompt(canvas)
  const rawPrompt = structuredPrompt.high_level_description
  const jsonPrompt = serializeStructuredPrompt(structuredPrompt)
  return {
    structuredPrompt,
    rawPrompt,
    jsonPrompt,
    renderedPrompt: renderIdeogramSystemPrompt(jsonPrompt, canvas.width, canvas.height),
  }
}

export const renderPrompt = renderIdeogramSystemPrompt
export const stringifyPrompt = serializeStructuredPrompt
