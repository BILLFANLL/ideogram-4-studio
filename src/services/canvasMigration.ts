import { STYLE_OPTIONS, normalizeCreativeDirection } from '@/services/creativeDirection'
import {
  IDEOGRAM_COMPONENT_TYPES,
  type CanvasDocument,
  type CanvasElement,
  type ElementType,
  type LegacyCanvasElement,
  type LegacyElementType,
} from '@/types'

type RawElement = CanvasElement | LegacyCanvasElement

const ACTIVE_TYPES = new Set<string>([...IDEOGRAM_COMPONENT_TYPES, 'group'])
const COMPONENT_TYPES = new Set<string>(IDEOGRAM_COMPONENT_TYPES)
const LEGACY_TYPES = new Set<LegacyElementType>([
  'reference-image',
  'mask',
  'prompt-block',
  'negative-prompt-block',
  'controlnet-block',
  'image-reference-block',
  'style-reference-block',
  'character-reference-block',
])

function isActiveType(type: string): type is ElementType {
  return ACTIVE_TYPES.has(type)
}

function isRawElement(value: unknown): value is RawElement {
  if (!value || typeof value !== 'object') return false
  const element = value as Partial<RawElement>
  return typeof element.id === 'string' && typeof element.type === 'string'
}

function isLegacyType(type: string): type is LegacyElementType {
  return LEGACY_TYPES.has(type as LegacyElementType)
}

function isLegacyElement(value: unknown): value is LegacyCanvasElement {
  return isRawElement(value) && isLegacyType(value.type)
}

function plainReference(value: unknown): string {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  return /^(?:data:|blob:|https?:\/\/|file:|\/|\\|[a-z]:[\\/])/i.test(text) ? '' : text
}

function uniqueText(values: readonly unknown[]): string[] {
  const seen = new Set<string>()
  return values.flatMap((value) => {
    if (typeof value !== 'string') return []
    const text = value.trim().replace(/[.\s]+$/u, '')
    const key = text.toLocaleLowerCase()
    if (!text || seen.has(key)) return []
    seen.add(key)
    return [text]
  })
}

function appendText(existing: unknown, values: string[]): string {
  const base = typeof existing === 'string' ? existing : ''
  const additions = uniqueText(values)
  if (!additions.length) return base
  const existingKey = base
    .trim()
    .replace(/[.\s]+$/u, '')
    .toLocaleLowerCase()
  const uniqueAdditions = additions.filter((value) => value.toLocaleLowerCase() !== existingKey)
  if (!uniqueAdditions.length) return base
  if (!base.trim()) return uniqueAdditions.join('. ')
  const separator = /[.!?。！？]\s*$/u.test(base) ? ' ' : '. '
  return `${base}${separator}${uniqueAdditions.join('. ')}`
}

function effectiveVisibility(element: RawElement, byId: Map<string, RawElement>): boolean {
  if (element.visible === false) return false
  const visited = new Set([element.id])
  let parentId = element.parentId
  while (parentId) {
    if (visited.has(parentId)) return false
    visited.add(parentId)
    const parent = byId.get(parentId)
    if (!parent) return true
    if (parent.visible === false) return false
    parentId = parent.parentId
  }
  return true
}

function flattenRemovedParent(
  element: CanvasElement,
  byId: Map<string, RawElement>,
): CanvasElement {
  let visible = element.visible
  let locked = element.locked
  let parentId = element.parentId
  const visited = new Set([element.id])
  while (parentId) {
    if (visited.has(parentId)) return { ...element, visible, locked, parentId: undefined }
    visited.add(parentId)
    const parent = byId.get(parentId)
    if (!parent) return { ...element, visible, locked, parentId: undefined }
    if (isActiveType(parent.type)) return { ...element, visible, locked, parentId }
    visible = visible && parent.visible !== false
    locked = locked || parent.locked === true
    parentId = parent.parentId
  }
  return { ...element, visible, locked, parentId: undefined }
}

function legacyGuidance(element: LegacyCanvasElement): {
  prompt: string[]
  negative: string[]
} {
  const visual = element.style?.visualDescription ?? ''
  const negative = element.negativePrompt ? [element.negativePrompt] : []
  switch (element.type) {
    case 'prompt-block':
      return { prompt: [element.prompt], negative }
    case 'negative-prompt-block':
      return { prompt: [], negative: [element.negativePrompt, element.prompt] }
    case 'reference-image':
    case 'image-reference-block': {
      const value = uniqueText([element.prompt, visual]).join('. ')
      return { prompt: value ? [`Image-reference direction: ${value}`] : [], negative }
    }
    case 'style-reference-block': {
      const value = uniqueText([element.prompt, visual]).join('. ')
      return { prompt: value ? [`Style direction: ${value}`] : [], negative }
    }
    case 'character-reference-block': {
      const value = uniqueText([
        element.prompt,
        visual,
        plainReference(element.characterReference),
      ]).join('. ')
      return { prompt: value ? [`Character direction: ${value}`] : [], negative }
    }
    case 'controlnet-block': {
      const value = uniqueText([element.prompt, visual, plainReference(element.controlNet)]).join(
        '. ',
      )
      return { prompt: value ? [`Composition guidance: ${value}`] : [], negative }
    }
    case 'mask':
      return { prompt: [], negative: [] }
  }
}

/**
 * Removes retired model components while preserving their source data in an inert archive.
 * Previously compiled prose is moved to the canvas brief; URLs and pixel payloads never leak.
 */
export function migrateCanvasComponents(document: CanvasDocument): CanvasDocument {
  const rawElements = (Array.isArray(document.elements) ? document.elements : []).filter(
    isRawElement,
  )
  const byId = new Map(rawElements.map((element) => [element.id, element]))
  const creative = normalizeCreativeDirection(document.creativeDirection)
  const promptAdditions: string[] = []
  const negativeAdditions: string[] = []
  const removed: LegacyCanvasElement[] = []

  const active = rawElements.flatMap((raw): CanvasElement[] => {
    if (!isActiveType(raw.type)) {
      if (isLegacyType(raw.type)) {
        const legacy = raw as unknown as LegacyCanvasElement
        removed.push(structuredClone(legacy))
        if (effectiveVisibility(legacy, byId)) {
          const guidance = legacyGuidance(legacy)
          promptAdditions.push(...guidance.prompt)
          negativeAdditions.push(...guidance.negative)
        }
      }
      return []
    }

    const element = flattenRemovedParent(raw as CanvasElement, byId)
    if (element.type !== 'group') return [element]
    const groupPrompt = uniqueText([element.prompt])
    const groupNegative = uniqueText([element.negativePrompt])
    if (effectiveVisibility(element, byId)) {
      promptAdditions.push(...groupPrompt)
      negativeAdditions.push(...groupNegative)
    }
    return [{ ...element, prompt: '', negativePrompt: '' }]
  })

  const existingArchive = (
    Array.isArray(document.legacyArchive?.removedElements)
      ? document.legacyArchive.removedElements
      : []
  ).filter(isLegacyElement)
  const archivedById = new Map(
    [...existingArchive, ...removed].map((element) => [element.id, element]),
  )
  const styleDirections = promptAdditions.flatMap((value) => {
    const match = /^Style direction:\s*(.+)$/i.exec(value)
    return match?.[1] ? [match[1].trim()] : []
  })
  const matchedStyle =
    creative.style === 'none'
      ? STYLE_OPTIONS.find((option) =>
          styleDirections.some(
            (value) => option.prompt?.toLocaleLowerCase() === value.toLocaleLowerCase(),
          ),
        )
      : undefined
  const remainingPrompt = matchedStyle
    ? promptAdditions.filter((value) => {
        const match = /^Style direction:\s*(.+)$/i.exec(value)
        return match?.[1]?.trim().toLocaleLowerCase() !== matchedStyle.prompt?.toLocaleLowerCase()
      })
    : promptAdditions
  const nextCreative = normalizeCreativeDirection({
    ...creative,
    prompt: appendText(creative.prompt, remainingPrompt),
    negativePrompt: appendText(creative.negativePrompt, negativeAdditions),
    ...(creative.style === 'none' && matchedStyle ? { style: matchedStyle.id } : {}),
  })

  return {
    ...document,
    creativeDirection: nextCreative,
    elements: active,
    ...(archivedById.size
      ? { legacyArchive: { version: 1, removedElements: [...archivedById.values()] } }
      : {}),
  }
}

export function isIdeogramComponentType(
  value: unknown,
): value is (typeof IDEOGRAM_COMPONENT_TYPES)[number] {
  return typeof value === 'string' && COMPONENT_TYPES.has(value)
}
