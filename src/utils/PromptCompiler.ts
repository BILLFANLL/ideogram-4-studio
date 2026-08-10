import {
  COMPOSITION_OPTIONS,
  STYLE_OPTIONS,
  WHITE_BALANCE_OPTIONS,
  getHighLevelDirectionPhrases,
  getLightingPhrase,
  normalizeCreativeDirection,
} from '@/services/creativeDirection'
import {
  IDEOGRAM_COMPONENT_TYPES,
  type BBox,
  type CanvasDocument,
  type CanvasElement,
  type CreativeMedium,
  type ElementType,
  type StructuredPrompt,
  type StructuredPromptElement,
  type StructuredPromptStyleDescription,
} from '@/types'
import {
  MAX_ELEMENT_PALETTE_COLORS,
  MAX_GLOBAL_PALETTE_COLORS,
  normalizeColorPalette,
} from '@/utils/colorPalette'

const COORDINATE_MAX = 1000
const MODEL_TYPES = new Set<string>(IDEOGRAM_COMPONENT_TYPES)
const GRAPHIC_TYPES = new Set<ElementType>(['logo', 'sticker', 'shape', 'frame'])
const TEXT_CARRIER_TYPES = new Set<ElementType>(['logo', 'sticker'])

function isEffectivelyVisible(
  element: CanvasElement,
  elementsById: Map<string, CanvasElement>,
): boolean {
  if (!element.visible) return false
  const visited = new Set([element.id])
  let parentId = element.parentId
  while (parentId) {
    if (visited.has(parentId)) return false
    visited.add(parentId)
    const parent = elementsById.get(parentId)
    if (!parent) return true
    if (!parent.visible) return false
    parentId = parent.parentId
  }
  return true
}

function assertCanvasSize(canvas: CanvasDocument): void {
  if (!Number.isFinite(canvas.width) || !Number.isFinite(canvas.height)) {
    throw new TypeError('Canvas dimensions must be finite numbers.')
  }
  if (canvas.width <= 0 || canvas.height <= 0) {
    throw new RangeError('Canvas dimensions must be greater than zero.')
  }
}

function clamp(value: number): number {
  return Math.min(COORDINATE_MAX, Math.max(0, Math.round(value)))
}

function normalizeSpan(start: number, end: number, extent: number): [number, number] {
  const first = clamp((Math.min(start, end) / extent) * COORDINATE_MAX)
  const second = clamp((Math.max(start, end) / extent) * COORDINATE_MAX)
  if (first !== second) return [first, second]
  return first === COORDINATE_MAX ? [COORDINATE_MAX - 1, COORDINATE_MAX] : [first, first + 1]
}

/** Convert a canvas-space bbox to Ideogram's [y1, x1, y2, x2] coordinate system. */
export function normalizeBBox(
  bbox: BBox,
  canvasWidth: number,
  canvasHeight: number,
): [number, number, number, number] {
  const [x1, x2] = normalizeSpan(bbox.x, bbox.x + bbox.width, canvasWidth)
  const [y1, y2] = normalizeSpan(bbox.y, bbox.y + bbox.height, canvasHeight)
  return [y1, x1, y2, x2]
}

function joinUnique(values: string[]): string[] {
  const seen = new Set<string>()
  return values.flatMap((value) => {
    const normalized = value.trim().replace(/[.\s]+$/u, '')
    const key = normalized.toLocaleLowerCase()
    if (!normalized || seen.has(key)) return []
    seen.add(key)
    return [normalized]
  })
}

function optionPrompt<T extends string>(
  id: T,
  options: readonly { id: T; prompt: string }[],
): string {
  return options.find((option) => option.id === id)?.prompt ?? ''
}

function photoDetails(direction: CanvasDocument['creativeDirection']): string {
  const photo = direction.photo
  if (!photo || typeof photo !== 'object') return ''
  return joinUnique(
    [photo.shot, photo.viewpoint, photo.lens, photo.depthOfField, photo.film, photo.custom].filter(
      (value): value is string => typeof value === 'string',
    ),
  ).join(', ')
}

function schemaMedium(medium: CreativeMedium, photo: boolean): string {
  if (photo) return 'photograph'
  if (medium === '3d-render') return '3d_render'
  if (medium === 'graphic-design') return 'graphic_design'
  return medium === 'auto' || medium === 'photograph' ? 'illustration' : medium
}

function fallbackArtStyle(medium: CreativeMedium): string {
  if (medium === '3d-render') return '3D render'
  if (medium === 'graphic-design') return 'graphic design'
  if (medium === 'painting') return 'painting'
  return 'illustration'
}

/** Build the optional official style block while keeping legacy preset-only workspaces useful. */
function buildStyleDescription(
  canvas: CanvasDocument,
): StructuredPromptStyleDescription | undefined {
  const source = canvas.creativeDirection
  const direction = normalizeCreativeDirection(source)
  const aesthetics = Array.isArray(source.aesthetics)
    ? source.aesthetics.filter((value): value is string => typeof value === 'string')
    : []
  const customPhoto = photoDetails(source)
  const customArtStyle = typeof source.artStyle === 'string' ? source.artStyle.trim() : ''
  const sceneDensity = typeof source.sceneDensity === 'string' ? source.sceneDensity.trim() : ''
  const normalizedPalette = normalizeColorPalette(source.colorPalette, MAX_GLOBAL_PALETTE_COLORS)
  const palette = normalizedPalette.length ? normalizedPalette : undefined
  const preset = STYLE_OPTIONS.find((option) => option.id === direction.style)
  const presetPhrase = preset?.prompt ?? ''
  const composition = optionPrompt(direction.composition, COMPOSITION_OPTIONS)
  const whiteBalance = optionPrompt(direction.whiteBalance, WHITE_BALANCE_OPTIONS)
  const lighting = joinUnique([getLightingPhrase(direction), whiteBalance]).join(', ')
  const hasStyleIntent = Boolean(
    direction.medium !== 'auto' ||
    direction.style !== 'none' ||
    direction.lighting !== 'auto' ||
    direction.whiteBalance !== 'auto' ||
    direction.composition !== 'auto' ||
    aesthetics.length ||
    customPhoto ||
    customArtStyle ||
    sceneDensity ||
    palette,
  )
  if (!hasStyleIntent) return undefined

  const usePhoto =
    direction.medium === 'photograph' || (direction.medium === 'auto' && !customArtStyle)
  const aestheticsValue =
    joinUnique([...aesthetics, composition, sceneDensity]).join(', ') || 'balanced, coherent'
  const lightingValue = lighting || 'balanced ambient lighting'

  if (usePhoto) {
    return {
      aesthetics: aestheticsValue,
      lighting: lightingValue,
      photo:
        joinUnique([customPhoto, preset?.medium === 'photograph' ? presetPhrase : '']).join(', ') ||
        'natural photographic capture',
      medium: schemaMedium(direction.medium, true),
      ...(palette ? { color_palette: palette } : {}),
    }
  }

  return {
    aesthetics: aestheticsValue,
    lighting: lightingValue,
    medium: schemaMedium(direction.medium, false),
    art_style:
      joinUnique([customArtStyle, preset?.medium !== 'photograph' ? presetPhrase : '']).join(
        ', ',
      ) || fallbackArtStyle(direction.medium),
    ...(palette ? { color_palette: palette } : {}),
  }
}

function buildSharedDetails(element: CanvasElement, includeVisual = true): string[] {
  const details: string[] = []
  if (includeVisual && element.style.visualDescription.trim()) {
    details.push(element.style.visualDescription.trim())
  }
  if (element.negativePrompt.trim()) details.push(`Exclude ${element.negativePrompt.trim()}`)
  if (element.rotation !== 0) details.push(`Rotated ${element.rotation} degrees`)
  if (element.opacity !== 1) details.push(`${Math.round(element.opacity * 100)} percent opacity`)
  if (element.weight > 1.05) details.push('Give this element stronger visual emphasis')
  if (element.weight < 0.95) details.push('Keep this element visually subordinate')
  return details
}

function graphicStyleDetails(element: CanvasElement): string[] {
  if (!GRAPHIC_TYPES.has(element.type)) return []
  const details: string[] = []
  if (element.style.fill.trim()) details.push(`Fill color ${element.style.fill.trim()}`)
  if (element.style.strokeWidth > 0 && element.style.stroke.trim()) {
    details.push(`Outline color ${element.style.stroke.trim()}`)
  }
  if (element.style.borderRadius > 0) details.push('Rounded corners')
  return details
}

function defaultObjectDescription(type: ElementType): string {
  if (type === 'logo') return 'Logo mark'
  if (type === 'sticker') return 'Sticker graphic'
  if (type === 'shape') return 'Geometric shape'
  if (type === 'frame') return 'Decorative border frame'
  return ''
}

function buildObjectDescription(element: CanvasElement): string {
  const visual = element.style.visualDescription.trim()
  const identity = element.prompt.trim() || visual || defaultObjectDescription(element.type)
  return joinUnique([
    identity,
    ...buildSharedDetails(element, visual !== identity),
    ...graphicStyleDetails(element),
  ]).join('. ')
}

function typefaceCategory(fontFamily: string): string {
  const family = fontFamily.toLocaleLowerCase()
  if (family.includes('mono')) return 'monospace'
  if (family.includes('script') || family.includes('cursive')) return 'script'
  if (family.includes('display')) return 'display'
  if (family.includes('serif') && !family.includes('sans')) return 'serif'
  return 'sans-serif'
}

function weightCategory(weight: number): string {
  if (weight < 350) return 'light'
  if (weight < 500) return 'regular'
  if (weight < 650) return 'medium'
  return 'bold'
}

function buildTextDescription(element: CanvasElement, role?: string): string {
  const style = element.style
  const typeface = style.typefaceCategory?.trim() || typefaceCategory(style.fontFamily)
  const weight = style.textWeight?.trim() || weightCategory(style.fontWeight)
  const typography = `${weight} ${style.fontStyle === 'italic' ? 'italic' : 'upright'} ${typeface} typeface, ${style.fontSize}px, ${style.color} text, ${style.textAlign}-aligned`
  return joinUnique([
    role || element.prompt.trim() || 'Text region',
    typography,
    style.textCase?.trim() ?? '',
    style.letterSpacing?.trim() ?? '',
    style.textOrientation?.trim() ?? '',
    style.textEffect?.trim() ?? '',
    ...buildSharedDetails(element),
  ]).join('. ')
}

function compileElement(element: CanvasElement, canvas: CanvasDocument): StructuredPromptElement[] {
  const bbox = normalizeBBox(element.bbox, canvas.width, canvas.height)
  const normalizedPalette = normalizeColorPalette(
    element.style.colorPalette,
    MAX_ELEMENT_PALETTE_COLORS,
  )
  const colorPalette = normalizedPalette.length ? normalizedPalette : undefined
  if (element.type === 'text-region') {
    if (!element.text.trim()) return []
    return [
      {
        type: 'text',
        bbox,
        text: element.text,
        desc: buildTextDescription(element),
        ...(colorPalette ? { color_palette: colorPalette } : {}),
      },
    ]
  }
  if (
    element.type === 'image-region' &&
    !element.prompt.trim() &&
    !element.style.visualDescription.trim()
  ) {
    return []
  }

  const description = buildObjectDescription(element)
  if (!description) return []
  const result: StructuredPromptElement[] = [
    {
      type: 'obj',
      bbox,
      desc: description,
      ...(colorPalette ? { color_palette: colorPalette } : {}),
    },
  ]
  if (TEXT_CARRIER_TYPES.has(element.type) && element.text.trim()) {
    result.push({
      type: 'text',
      bbox,
      text: element.text,
      desc: buildTextDescription(
        element,
        element.type === 'logo' ? 'Brand wordmark' : 'Sticker copy',
      ),
      ...(colorPalette ? { color_palette: colorPalette } : {}),
    })
  }
  return result
}

function getBackground(canvas: CanvasDocument, elements: CanvasElement[]): string {
  const creative = normalizeCreativeDirection(canvas.creativeDirection)
  const backgroundElements = elements.filter((element) => element.type === 'background')
  const descriptions = backgroundElements.flatMap((element) =>
    joinUnique([element.prompt, element.style.visualDescription]),
  )
  const exclusions = backgroundElements.flatMap((element) =>
    element.negativePrompt.trim() ? [`Exclude ${element.negativePrompt.trim()}`] : [],
  )
  const canvasBackground = canvas.background.trim()
  const fallback = /^#(?:[0-9a-f]{3,8})$/i.test(canvasBackground)
    ? `Solid ${canvasBackground} studio background`
    : canvasBackground
  const base = descriptions.join('. ').trim() || fallback || 'neutral background'
  if (/^(transparent|transparent background)$/i.test(base)) return 'transparent background'
  return joinUnique([base, ...exclusions, getLightingPhrase(creative)]).join('. ')
}

/** True when generation has semantic input beyond the artboard's default name and color. */
export function hasModelInput(canvas: CanvasDocument): boolean {
  const creative = normalizeCreativeDirection(canvas.creativeDirection)
  const hasPhotoDirection = Object.values(creative.photo).some((value) => value.trim())
  const hasPositiveCanvasDirection = Boolean(
    creative.prompt.trim() ||
    creative.medium !== 'auto' ||
    creative.style !== 'none' ||
    creative.lighting !== 'auto' ||
    creative.whiteBalance !== 'auto' ||
    creative.composition !== 'auto' ||
    creative.aesthetics.length ||
    hasPhotoDirection ||
    creative.artStyle.trim() ||
    creative.colorPalette.length ||
    creative.sceneDensity.trim(),
  )
  if (hasPositiveCanvasDirection) return true
  const elementsById = new Map(canvas.elements.map((element) => [element.id, element]))
  return canvas.elements.some((element) => {
    if (!MODEL_TYPES.has(element.type) || !isEffectivelyVisible(element, elementsById)) return false
    if (element.type === 'text-region') return Boolean(element.text.trim())
    if (element.type === 'shape' || element.type === 'frame') return true
    if (element.type === 'logo' || element.type === 'sticker') {
      return Boolean(
        element.prompt.trim() || element.text.trim() || element.style.visualDescription.trim(),
      )
    }
    return Boolean(element.prompt.trim() || element.style.visualDescription.trim())
  })
}

/** Deterministically compiles the visible native components into Ideogram's exact JSON schema. */
export function compilePrompt(canvas: CanvasDocument): StructuredPrompt {
  assertCanvasSize(canvas)
  const creative = normalizeCreativeDirection(canvas.creativeDirection)
  const elementsById = new Map(canvas.elements.map((element) => [element.id, element]))
  const visible = canvas.elements
    .filter(
      (element) => MODEL_TYPES.has(element.type) && isEffectivelyVisible(element, elementsById),
    )
    .map((element, index) => ({ element, index }))
    .sort((left, right) => left.element.zIndex - right.element.zIndex || left.index - right.index)
    .map(({ element }) => element)

  const elements = visible
    .filter((element) => element.type !== 'background')
    .flatMap((element) => compileElement(element, canvas))
  const visualSummary = visible
    .filter((element) => element.type !== 'background' && element.type !== 'text-region')
    .flatMap((element) => joinUnique([element.prompt, element.style.visualDescription]))
  const subject = creative.prompt.trim() || visualSummary.join('. ') || canvas.name.trim()
  const exclusions = creative.negativePrompt.trim()
    ? [`Exclude ${creative.negativePrompt.trim()}`]
    : []
  const base = joinUnique([subject || 'Untitled composition', ...exclusions]).join('. ')
  const background = getBackground(canvas, visible)
  const directionPhrases = [
    ...getHighLevelDirectionPhrases(creative),
    ...(background === 'transparent background' ? [getLightingPhrase(creative)] : []),
  ].filter((phrase) => !base.toLocaleLowerCase().includes(phrase.toLocaleLowerCase()))
  let highLevelDescription = [base, directionPhrases.join(', ')].filter(Boolean).join(', ')
  if (
    background === 'transparent background' &&
    !highLevelDescription.includes('on a transparent background')
  ) {
    highLevelDescription = `${highLevelDescription} on a transparent background`
  }
  const styleDescription = buildStyleDescription(canvas)

  return {
    high_level_description: highLevelDescription,
    ...(styleDescription ? { style_description: styleDescription } : {}),
    compositional_deconstruction: { background, elements },
  }
}

export class PromptCompiler {
  compile(canvas: CanvasDocument): StructuredPrompt {
    return compilePrompt(canvas)
  }

  static compile(canvas: CanvasDocument): StructuredPrompt {
    return compilePrompt(canvas)
  }
}

export default PromptCompiler
