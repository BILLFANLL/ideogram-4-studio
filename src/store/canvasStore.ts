import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type {
  BBox,
  CanvasCreativeDirection,
  CanvasDocument,
  CanvasElement,
  CanvasFormat,
  CanvasViewport,
  ElementStyle,
  ElementType,
  IdeogramComponentType,
  WorkspaceFile,
} from '@/types'
import {
  DEFAULT_CREATIVE_DIRECTION,
  normalizeCreativeDirection,
} from '@/services/creativeDirection'
import { migrateCanvasComponents } from '@/services/canvasMigration'
import {
  calculateResolution,
  inferResolutionSelection,
  normalizeResolutionSelection,
  type ResolutionSelection,
} from '@/services/resolution'
import { DEFAULT_TYPOGRAPHY, normalizeElementTypography } from '@/services/typography'
import { normalizeElementColorPalette } from '@/utils/colorPalette'

import { useSelectionStore } from './selectionStore'

const MAX_UNDO_STEPS = 100
const MIN_ZOOM = 0.05
const MAX_ZOOM = 8
const PASTE_OFFSET = 24

export const ELEMENT_LABELS: Record<ElementType, string> = {
  'image-region': 'Image Region',
  'text-region': 'Text Region',
  background: 'Background',
  logo: 'Logo',
  sticker: 'Sticker',
  shape: 'Shape',
  group: 'Group',
  frame: 'Frame',
}

export const DEFAULT_ELEMENT_STYLE: ElementStyle = {
  fill: 'rgba(99, 102, 241, 0.12)',
  stroke: '#818cf8',
  strokeWidth: 1,
  borderRadius: 12,
  fontFamily: 'Inter',
  fontSize: 32,
  fontWeight: 600,
  fontStyle: 'normal',
  textAlign: 'center',
  color: '#ffffff',
  visualDescription: '',
  colorPalette: [],
  ...DEFAULT_TYPOGRAPHY,
}

export const DEFAULT_CANVAS_VIEWPORT: CanvasViewport = {
  zoom: 1,
  pan: { x: 0, y: 0 },
  showGrid: true,
  showGuides: true,
  snapToGrid: true,
  gridSize: 16,
}

type ElementPatch = Omit<Partial<CanvasElement>, 'bbox' | 'style'> & {
  bbox?: Partial<BBox>
  style?: Partial<ElementStyle>
}

type ElementPatchFactory = (element: CanvasElement) => ElementPatch

export type NewCanvasElement = Omit<Partial<CanvasElement>, 'type' | 'bbox' | 'style'> & {
  bbox?: Partial<BBox>
  style?: Partial<ElementStyle>
}

export type NewCanvasDocument = Omit<Partial<CanvasDocument>, 'elements' | 'viewport'> & {
  elements?: CanvasElement[]
  viewport?: Partial<CanvasViewport>
}

export type ReorderDirection = 'up' | 'down' | 'front' | 'back'

interface CanvasStore {
  document: CanvasDocument
  hasExplicitCanvas: boolean
  hasHydrated: boolean
  clipboard: CanvasElement[]
  clipboardRootIds: string[]
  pasteCount: number
  past: CanvasDocument[]
  future: CanvasDocument[]
  canUndo: boolean
  canRedo: boolean
  hasClipboard: boolean
  markHydrated: () => void
  createNewDocument: (input?: NewCanvasDocument) => void
  replaceDocument: (document: CanvasDocument, preserveHistory?: boolean) => void
  importWorkspace: (workspace: WorkspaceFile | CanvasDocument, preserveHistory?: boolean) => void
  updateDocument: (patch: Partial<Pick<CanvasDocument, 'name' | 'background'>>) => void
  updateCreativeDirection: (patch: Partial<CanvasCreativeDirection>) => void
  setCanvasFormat: (format: CanvasFormat) => void
  addElement: (type: IdeogramComponentType, input?: NewCanvasElement) => string
  insertElement: (element: CanvasElement) => string
  updateElement: (id: string, patch: ElementPatch) => void
  updateElements: (ids: string[], patch: ElementPatch | ElementPatchFactory) => void
  removeElement: (id: string) => void
  removeElements: (ids: string[]) => void
  deleteElements: (ids?: string[]) => void
  reorderElement: (id: string, direction: ReorderDirection) => void
  bringToFront: (ids?: string[]) => void
  sendToBack: (ids?: string[]) => void
  toggleLock: (id: string) => void
  toggleVisibility: (id: string) => void
  groupElements: (ids?: string[]) => string | null
  ungroupElements: (ids?: string[]) => string[]
  copyElements: (ids?: string[]) => void
  copySelection: () => void
  pasteElements: () => string[]
  paste: () => string[]
  duplicateElements: (ids?: string[]) => string[]
  undo: () => void
  redo: () => void
  clearUndoHistory: () => void
  setZoom: (zoom: number) => void
  zoomBy: (factor: number, origin?: { x: number; y: number }) => void
  setPan: (pan: { x: number; y: number }) => void
  panBy: (delta: { x: number; y: number }) => void
  resetViewport: () => void
  toggleGrid: () => void
  toggleGuides: () => void
  toggleSnapToGrid: () => void
  setGridSize: (gridSize: number) => void
}

const createId = (prefix: string) => {
  const uuid = globalThis.crypto?.randomUUID?.()
  return `${prefix}-${uuid ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`
}

const cloneDocument = (document: CanvasDocument) => structuredClone(document)

const defaultBBox = (type: ElementType): BBox => {
  if (type === 'background' || type === 'frame') {
    return { x: 80, y: 80, width: 640, height: 640 }
  }
  if (type === 'text-region' || type === 'logo') {
    return { x: 160, y: 160, width: 360, height: 112 }
  }
  return { x: 160, y: 160, width: 280, height: 280 }
}

const normalizeBBox = (bbox: BBox): BBox => ({
  x: Number.isFinite(bbox.x) ? bbox.x : 0,
  y: Number.isFinite(bbox.y) ? bbox.y : 0,
  width: Math.max(1, Number.isFinite(bbox.width) ? bbox.width : 1),
  height: Math.max(1, Number.isFinite(bbox.height) ? bbox.height : 1),
})

const normalizeElementStyle = (
  type: ElementType,
  style: Partial<ElementStyle> | null | undefined,
): ElementStyle => ({
  ...DEFAULT_ELEMENT_STYLE,
  ...style,
  colorPalette:
    type === 'background' || type === 'group'
      ? []
      : normalizeElementColorPalette(style?.colorPalette),
  ...(type === 'text-region' || type === 'logo' || type === 'sticker'
    ? normalizeElementTypography(style)
    : DEFAULT_TYPOGRAPHY),
})

const normalizeElement = (element: CanvasElement): CanvasElement => ({
  id: element.id,
  name: element.name,
  type: element.type,
  bbox: normalizeBBox(element.bbox),
  rotation: Number.isFinite(element.rotation) ? element.rotation : 0,
  opacity: Math.min(1, Math.max(0, element.opacity)),
  zIndex: Number.isFinite(element.zIndex) ? element.zIndex : 0,
  visible: element.visible !== false,
  locked: element.locked === true,
  prompt: typeof element.prompt === 'string' ? element.prompt : '',
  negativePrompt: typeof element.negativePrompt === 'string' ? element.negativePrompt : '',
  text: typeof element.text === 'string' ? element.text : '',
  style: normalizeElementStyle(element.type, element.style),
  weight: Number.isFinite(element.weight) ? element.weight : 1,
  seed: Math.max(0, Math.round(element.seed)),
  ...(element.parentId ? { parentId: element.parentId } : {}),
})

const normalizeZIndices = (elements: CanvasElement[]) =>
  [...elements]
    .sort((left, right) => left.zIndex - right.zIndex)
    .map((element, zIndex) => ({ ...element, zIndex }))

const normalizeDocument = (document: CanvasDocument): CanvasDocument => {
  const migratedDocument = migrateCanvasComponents(document)
  const originalWidth = Math.max(64, Math.round(migratedDocument.width))
  const originalHeight = Math.max(64, Math.round(migratedDocument.height))
  const legacyDocument = migratedDocument as CanvasDocument & {
    format?: CanvasFormat
    creativeDirection?: CanvasCreativeDirection
  }
  const format: ResolutionSelection = legacyDocument.format
    ? normalizeResolutionSelection(legacyDocument.format)
    : inferResolutionSelection(originalWidth, originalHeight)
  const { effective } = calculateResolution(format)
  const scaleX = effective.width / originalWidth
  const scaleY = effective.height / originalHeight
  const elements = migratedDocument.elements.map((element) =>
    normalizeElement({
      ...element,
      bbox: {
        x: element.bbox.x * scaleX,
        y: element.bbox.y * scaleY,
        width: element.bbox.width * scaleX,
        height: element.bbox.height * scaleY,
      },
    }),
  )

  return {
    ...migratedDocument,
    format,
    creativeDirection: normalizeCreativeDirection(legacyDocument.creativeDirection),
    width: effective.width,
    height: effective.height,
    elements: normalizeZIndices(elements),
    viewport: {
      ...DEFAULT_CANVAS_VIEWPORT,
      ...migratedDocument.viewport,
      zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, migratedDocument.viewport.zoom)),
      pan: { ...migratedDocument.viewport.pan },
      gridSize: Math.max(1, Math.round(migratedDocument.viewport.gridSize)),
    },
    updatedAt: migratedDocument.updatedAt || new Date().toISOString(),
  }
}

export const createCanvasDocument = (input: NewCanvasDocument = {}): CanvasDocument => {
  const format = input.format
    ? normalizeResolutionSelection(input.format)
    : input.width !== undefined || input.height !== undefined
      ? inferResolutionSelection(input.width ?? 1024, input.height ?? 1024)
      : normalizeResolutionSelection(undefined)
  return normalizeDocument({
    id: input.id ?? createId('canvas'),
    name: input.name ?? 'Untitled Studio',
    width: input.width ?? 1024,
    height: input.height ?? 1024,
    format,
    creativeDirection: input.creativeDirection ?? DEFAULT_CREATIVE_DIRECTION,
    background: input.background ?? '#101014',
    elements: input.elements ?? [],
    ...(input.legacyArchive ? { legacyArchive: structuredClone(input.legacyArchive) } : {}),
    viewport: { ...DEFAULT_CANVAS_VIEWPORT, ...input.viewport },
    updatedAt: input.updatedAt ?? new Date().toISOString(),
  })
}

export const createCanvasElement = (
  type: ElementType,
  zIndex = 0,
  input: NewCanvasElement = {},
): CanvasElement => {
  const baseBBox = defaultBBox(type)
  return normalizeElement({
    id: input.id ?? createId(type),
    name: input.name ?? ELEMENT_LABELS[type],
    type,
    bbox: { ...baseBBox, ...input.bbox },
    rotation: input.rotation ?? 0,
    opacity: input.opacity ?? 1,
    zIndex: input.zIndex ?? zIndex,
    visible: input.visible ?? true,
    locked: input.locked ?? false,
    prompt: input.prompt ?? '',
    negativePrompt: input.negativePrompt ?? '',
    text: input.text ?? '',
    style: normalizeElementStyle(type, input.style),
    weight: input.weight ?? 1,
    seed: input.seed ?? 0,
    ...(input.parentId ? { parentId: input.parentId } : {}),
  })
}

const touch = (document: CanvasDocument): CanvasDocument => ({
  ...document,
  updatedAt: new Date().toISOString(),
})

const applyElementPatch = (element: CanvasElement, patch: ElementPatch): CanvasElement =>
  normalizeElement({
    ...element,
    ...patch,
    bbox: patch.bbox ? { ...element.bbox, ...patch.bbox } : element.bbox,
    style: patch.style ? { ...element.style, ...patch.style } : element.style,
  })

const historyState = (state: CanvasStore, document: CanvasDocument): Partial<CanvasStore> => {
  const past = [...state.past.slice(-(MAX_UNDO_STEPS - 1)), cloneDocument(state.document)]
  return {
    document: touch(normalizeDocument(document)),
    past,
    future: [],
    canUndo: true,
    canRedo: false,
  }
}

const collectWithDescendants = (elements: CanvasElement[], ids: string[]) => {
  const collected = new Set(ids)
  let changed = true
  while (changed) {
    changed = false
    elements.forEach((element) => {
      if (element.parentId && collected.has(element.parentId) && !collected.has(element.id)) {
        collected.add(element.id)
        changed = true
      }
    })
  }
  return collected
}

const cloneElementSet = (
  source: CanvasElement[],
  rootIds: string[],
  offset: number,
  zIndexStart: number,
) => {
  const idMap = new Map(source.map((element) => [element.id, createId(element.type)]))
  const clones = source.map((element, index) => ({
    ...structuredClone(element),
    id: idMap.get(element.id) ?? createId(element.type),
    name: `${element.name} Copy`,
    bbox: {
      ...element.bbox,
      x: element.bbox.x + offset,
      y: element.bbox.y + offset,
    },
    zIndex: zIndexStart + index,
    ...(element.parentId ? { parentId: idMap.get(element.parentId) ?? element.parentId } : {}),
  }))
  return {
    clones,
    clonedRootIds: rootIds.flatMap((id) => {
      const cloneId = idMap.get(id)
      return cloneId ? [cloneId] : []
    }),
  }
}

const selectedOr = (ids?: string[]) => ids ?? useSelectionStore.getState().selectedIds

export function mergeCanvasPersistedState(persisted: unknown, current: CanvasStore): CanvasStore {
  const restored =
    persisted && typeof persisted === 'object' ? (persisted as Partial<CanvasStore>) : {}
  return {
    ...current,
    ...(restored.document
      ? {
          document: normalizeDocument(restored.document),
          // v1 persisted only the document. Treat every valid legacy
          // document as deliberately created so upgrades never interrupt it.
          hasExplicitCanvas: restored.hasExplicitCanvas ?? true,
        }
      : {}),
  }
}

export function migrateCanvasPersistedState(persisted: unknown, version: number): unknown {
  if (version !== 1 || !persisted || typeof persisted !== 'object') return {}
  const restored = persisted as Partial<CanvasStore>
  return restored.document
    ? { ...restored, document: normalizeDocument(restored.document) }
    : restored
}

export const snapValueToGrid = (value: number, gridSize: number) =>
  Math.round(value / Math.max(1, gridSize)) * Math.max(1, gridSize)

export const snapBBoxToGrid = (bbox: BBox, gridSize: number): BBox => ({
  ...bbox,
  x: snapValueToGrid(bbox.x, gridSize),
  y: snapValueToGrid(bbox.y, gridSize),
  width: snapValueToGrid(bbox.width, gridSize),
  height: snapValueToGrid(bbox.height, gridSize),
})

export const useCanvasStore = create<CanvasStore>()(
  persist(
    (set, get) => ({
      document: createCanvasDocument(),
      hasExplicitCanvas: false,
      hasHydrated: false,
      clipboard: [],
      clipboardRootIds: [],
      pasteCount: 0,
      past: [],
      future: [],
      canUndo: false,
      canRedo: false,
      hasClipboard: false,

      markHydrated: () => set({ hasHydrated: true }),

      createNewDocument: (input) => {
        set({
          document: createCanvasDocument(input),
          hasExplicitCanvas: true,
          past: [],
          future: [],
          canUndo: false,
          canRedo: false,
        })
        useSelectionStore.getState().clearSelection()
      },

      replaceDocument: (document, preserveHistory = false) => {
        const next = normalizeDocument(cloneDocument(document))
        set((state) =>
          preserveHistory
            ? { ...historyState(state, next), hasExplicitCanvas: true }
            : {
                document: next,
                hasExplicitCanvas: true,
                past: [],
                future: [],
                canUndo: false,
                canRedo: false,
              },
        )
        useSelectionStore.getState().retainSelection(next.elements.map((element) => element.id))
      },

      importWorkspace: (workspace, preserveHistory = false) => {
        const document = 'canvas' in workspace ? workspace.canvas : workspace
        get().replaceDocument(document, preserveHistory)
      },

      updateDocument: (patch) =>
        set((state) => historyState(state, { ...state.document, ...patch })),

      updateCreativeDirection: (patch) =>
        set((state) =>
          historyState(state, {
            ...state.document,
            creativeDirection: normalizeCreativeDirection({
              ...state.document.creativeDirection,
              ...patch,
            }),
          }),
        ),

      setCanvasFormat: (format) =>
        set((state) => historyState(state, { ...state.document, format })),

      addElement: (type, input) => {
        const element = createCanvasElement(type, get().document.elements.length, input)
        set((state) =>
          historyState(state, {
            ...state.document,
            elements: [...state.document.elements, element],
          }),
        )
        useSelectionStore.getState().selectOnly(element.id)
        return element.id
      },

      insertElement: (incoming) => {
        const existingIds = new Set(get().document.elements.map(({ id }) => id))
        const element = normalizeElement({
          ...structuredClone(incoming),
          id: existingIds.has(incoming.id) ? createId(incoming.type) : incoming.id,
          zIndex: get().document.elements.length,
        })
        set((state) =>
          historyState(state, {
            ...state.document,
            elements: [...state.document.elements, element],
          }),
        )
        useSelectionStore.getState().selectOnly(element.id)
        return element.id
      },

      updateElement: (id, patch) =>
        set((state) => {
          if (!state.document.elements.some((element) => element.id === id)) {
            return state
          }
          return historyState(state, {
            ...state.document,
            elements: state.document.elements.map((element) =>
              element.id === id ? applyElementPatch(element, patch) : element,
            ),
          })
        }),

      updateElements: (ids, patch) => {
        const selected = new Set(ids)
        set((state) => {
          if (!state.document.elements.some((element) => selected.has(element.id))) {
            return state
          }
          return historyState(state, {
            ...state.document,
            elements: state.document.elements.map((element) => {
              if (!selected.has(element.id)) return element
              const nextPatch = typeof patch === 'function' ? patch(element) : patch
              return applyElementPatch(element, nextPatch)
            }),
          })
        })
      },

      removeElement: (id) => get().removeElements([id]),
      removeElements: (ids) => get().deleteElements(ids),

      deleteElements: (ids) => {
        const requested = selectedOr(ids)
        if (requested.length === 0) return
        const removed = collectWithDescendants(get().document.elements, requested)
        set((state) =>
          historyState(state, {
            ...state.document,
            elements: state.document.elements.filter((element) => !removed.has(element.id)),
          }),
        )
        useSelectionStore.getState().removeFromSelection([...removed])
      },

      reorderElement: (id, direction) => {
        set((state) => {
          const elements = normalizeZIndices(state.document.elements)
          const index = elements.findIndex((element) => element.id === id)
          if (index < 0) return state
          const target =
            direction === 'front'
              ? elements.length - 1
              : direction === 'back'
                ? 0
                : direction === 'up'
                  ? Math.min(elements.length - 1, index + 1)
                  : Math.max(0, index - 1)
          if (target === index) return state
          const reordered = [...elements]
          const [element] = reordered.splice(index, 1)
          if (!element) return state
          reordered.splice(target, 0, element)
          return historyState(state, {
            ...state.document,
            elements: reordered.map((item, zIndex) => ({ ...item, zIndex })),
          })
        })
      },

      bringToFront: (ids) => {
        const requested = new Set(selectedOr(ids))
        if (requested.size === 0) return
        set((state) => {
          const elements = normalizeZIndices(state.document.elements)
          const back = elements.filter((element) => !requested.has(element.id))
          const front = elements.filter((element) => requested.has(element.id))
          if (front.length === 0) return state
          return historyState(state, {
            ...state.document,
            elements: [...back, ...front].map((element, zIndex) => ({
              ...element,
              zIndex,
            })),
          })
        })
      },

      sendToBack: (ids) => {
        const requested = new Set(selectedOr(ids))
        if (requested.size === 0) return
        set((state) => {
          const elements = normalizeZIndices(state.document.elements)
          const back = elements.filter((element) => requested.has(element.id))
          const front = elements.filter((element) => !requested.has(element.id))
          if (back.length === 0) return state
          return historyState(state, {
            ...state.document,
            elements: [...back, ...front].map((element, zIndex) => ({
              ...element,
              zIndex,
            })),
          })
        })
      },

      toggleLock: (id) =>
        get().updateElement(id, {
          locked: !get().document.elements.find((element) => element.id === id)?.locked,
        }),

      toggleVisibility: (id) =>
        get().updateElement(id, {
          visible: !get().document.elements.find((element) => element.id === id)?.visible,
        }),

      groupElements: (ids) => {
        const requested = new Set(selectedOr(ids))
        const elements = get().document.elements.filter((element) => requested.has(element.id))
        if (elements.length < 2) return null

        const left = Math.min(...elements.map((element) => element.bbox.x))
        const top = Math.min(...elements.map((element) => element.bbox.y))
        const right = Math.max(...elements.map((element) => element.bbox.x + element.bbox.width))
        const bottom = Math.max(...elements.map((element) => element.bbox.y + element.bbox.height))
        const parentIds = new Set(elements.map((element) => element.parentId))
        const group = createCanvasElement('group', get().document.elements.length, {
          name: 'Group',
          bbox: { x: left, y: top, width: right - left, height: bottom - top },
          ...(parentIds.size === 1 && elements[0]?.parentId
            ? { parentId: elements[0].parentId }
            : {}),
        })

        set((state) =>
          historyState(state, {
            ...state.document,
            elements: [
              ...state.document.elements.map((element) =>
                requested.has(element.id) ? { ...element, parentId: group.id } : element,
              ),
              group,
            ],
          }),
        )
        useSelectionStore.getState().selectOnly(group.id)
        return group.id
      },

      ungroupElements: (ids) => {
        const requested = new Set(selectedOr(ids))
        const groups = get().document.elements.filter(
          (element) => element.type === 'group' && requested.has(element.id),
        )
        if (groups.length === 0) return []
        const groupIds = new Set(groups.map((group) => group.id))
        const parentByGroup = new Map(groups.map((group) => [group.id, group.parentId]))
        const childIds: string[] = []

        set((state) =>
          historyState(state, {
            ...state.document,
            elements: state.document.elements.flatMap((element) => {
              if (groupIds.has(element.id)) return []
              if (!element.parentId || !groupIds.has(element.parentId)) return [element]
              childIds.push(element.id)
              const parentId = parentByGroup.get(element.parentId)
              if (parentId) return [{ ...element, parentId }]
              const withoutParent = { ...element }
              delete withoutParent.parentId
              return [withoutParent]
            }),
          }),
        )
        useSelectionStore.getState().selectMany(childIds)
        return childIds
      },

      copyElements: (ids) => {
        const requested = selectedOr(ids)
        if (requested.length === 0) return
        const allIds = collectWithDescendants(get().document.elements, requested)
        const clipboard = get()
          .document.elements.filter((element) => allIds.has(element.id))
          .map((element) => structuredClone(element))
        set({
          clipboard,
          clipboardRootIds: requested.filter((id) => allIds.has(id)),
          pasteCount: 0,
          hasClipboard: clipboard.length > 0,
        })
      },

      copySelection: () => get().copyElements(),

      pasteElements: () => {
        const state = get()
        if (state.clipboard.length === 0) return []
        const offset = PASTE_OFFSET * (state.pasteCount + 1)
        const { clones, clonedRootIds } = cloneElementSet(
          state.clipboard,
          state.clipboardRootIds,
          offset,
          state.document.elements.length,
        )
        set((current) => ({
          ...historyState(current, {
            ...current.document,
            elements: [...current.document.elements, ...clones],
          }),
          pasteCount: current.pasteCount + 1,
        }))
        useSelectionStore.getState().selectMany(clonedRootIds)
        return clonedRootIds
      },

      paste: () => get().pasteElements(),

      duplicateElements: (ids) => {
        const requested = selectedOr(ids)
        if (requested.length === 0) return []
        const allIds = collectWithDescendants(get().document.elements, requested)
        const source = get().document.elements.filter((element) => allIds.has(element.id))
        const { clones, clonedRootIds } = cloneElementSet(
          source,
          requested,
          PASTE_OFFSET,
          get().document.elements.length,
        )
        set((state) =>
          historyState(state, {
            ...state.document,
            elements: [...state.document.elements, ...clones],
          }),
        )
        useSelectionStore.getState().selectMany(clonedRootIds)
        return clonedRootIds
      },

      undo: () => {
        const state = get()
        const previous = state.past.at(-1)
        if (!previous) return
        const past = state.past.slice(0, -1)
        const future = [cloneDocument(state.document), ...state.future].slice(0, MAX_UNDO_STEPS)
        set({
          document: cloneDocument(previous),
          past,
          future,
          canUndo: past.length > 0,
          canRedo: true,
        })
        useSelectionStore.getState().retainSelection(previous.elements.map((element) => element.id))
      },

      redo: () => {
        const state = get()
        const next = state.future[0]
        if (!next) return
        const past = [...state.past.slice(-(MAX_UNDO_STEPS - 1)), cloneDocument(state.document)]
        const future = state.future.slice(1)
        set({
          document: cloneDocument(next),
          past,
          future,
          canUndo: true,
          canRedo: future.length > 0,
        })
        useSelectionStore.getState().retainSelection(next.elements.map((element) => element.id))
      },

      clearUndoHistory: () => set({ past: [], future: [], canUndo: false, canRedo: false }),

      setZoom: (zoom) =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: {
              ...state.document.viewport,
              zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)),
            },
          }),
        })),

      zoomBy: (factor, origin) =>
        set((state) => {
          const viewport = state.document.viewport
          const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, viewport.zoom * factor))
          if (!origin) {
            return {
              document: touch({
                ...state.document,
                viewport: { ...viewport, zoom },
              }),
            }
          }
          const ratio = zoom / viewport.zoom
          return {
            document: touch({
              ...state.document,
              viewport: {
                ...viewport,
                zoom,
                pan: {
                  x: origin.x - (origin.x - viewport.pan.x) * ratio,
                  y: origin.y - (origin.y - viewport.pan.y) * ratio,
                },
              },
            }),
          }
        }),

      setPan: (pan) =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: { ...state.document.viewport, pan: { ...pan } },
          }),
        })),

      panBy: (delta) =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: {
              ...state.document.viewport,
              pan: {
                x: state.document.viewport.pan.x + delta.x,
                y: state.document.viewport.pan.y + delta.y,
              },
            },
          }),
        })),

      resetViewport: () =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: { ...DEFAULT_CANVAS_VIEWPORT },
          }),
        })),

      toggleGrid: () =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: {
              ...state.document.viewport,
              showGrid: !state.document.viewport.showGrid,
            },
          }),
        })),

      toggleGuides: () =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: {
              ...state.document.viewport,
              showGuides: !state.document.viewport.showGuides,
            },
          }),
        })),

      toggleSnapToGrid: () =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: {
              ...state.document.viewport,
              snapToGrid: !state.document.viewport.snapToGrid,
            },
          }),
        })),

      setGridSize: (gridSize) =>
        set((state) => ({
          document: touch({
            ...state.document,
            viewport: {
              ...state.document.viewport,
              gridSize: Math.max(1, Math.round(gridSize)),
            },
          }),
        })),
    }),
    {
      name: 'ideogram-studio-canvas',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        document: state.document,
        hasExplicitCanvas: state.hasExplicitCanvas,
      }),
      merge: mergeCanvasPersistedState,
      migrate: migrateCanvasPersistedState,
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.markHydrated()
          return
        }
        // Unblock first-run setup even when browser storage is unavailable.
        queueMicrotask(() => useCanvasStore.setState({ hasHydrated: true }))
      },
    },
  ),
)

export type { CanvasStore, ElementPatch }
