import { create } from 'zustand'

import type { BBox, CanvasElement } from '@/types'

export type SelectionMode = 'replace' | 'add' | 'toggle'

interface SelectionStore {
  selectedIds: string[]
  focusedId: string | null
  marquee: BBox | null
  selectOnly: (id: string | null) => void
  toggle: (id: string) => void
  selectMany: (ids: string[], mode?: SelectionMode) => void
  clearSelection: () => void
  setFocusedId: (id: string | null) => void
  setMarquee: (marquee: BBox | null) => void
  selectInMarquee: (elements: CanvasElement[], marquee: BBox, mode?: SelectionMode) => void
  removeFromSelection: (ids: string[]) => void
  retainSelection: (validIds: string[]) => void
}

const unique = (ids: string[]) => [...new Set(ids)]

const intersects = (element: BBox, marquee: BBox) => {
  const marqueeLeft = Math.min(marquee.x, marquee.x + marquee.width)
  const marqueeTop = Math.min(marquee.y, marquee.y + marquee.height)
  const marqueeRight = Math.max(marquee.x, marquee.x + marquee.width)
  const marqueeBottom = Math.max(marquee.y, marquee.y + marquee.height)
  const elementRight = element.x + element.width
  const elementBottom = element.y + element.height

  return !(
    elementRight < marqueeLeft ||
    element.x > marqueeRight ||
    elementBottom < marqueeTop ||
    element.y > marqueeBottom
  )
}

const applySelectionMode = (current: string[], incoming: string[], mode: SelectionMode) => {
  if (mode === 'replace') return unique(incoming)
  if (mode === 'add') return unique([...current, ...incoming])

  const next = new Set(current)
  incoming.forEach((id) => {
    if (next.has(id)) next.delete(id)
    else next.add(id)
  })
  return [...next]
}

export const useSelectionStore = create<SelectionStore>()((set) => ({
  selectedIds: [],
  focusedId: null,
  marquee: null,

  selectOnly: (id) => set({ selectedIds: id ? [id] : [], focusedId: id, marquee: null }),

  toggle: (id) =>
    set((state) => {
      const selectedIds = applySelectionMode(state.selectedIds, [id], 'toggle')
      return {
        selectedIds,
        focusedId: selectedIds.includes(id) ? id : (selectedIds.at(-1) ?? null),
      }
    }),

  selectMany: (ids, mode = 'replace') =>
    set((state) => {
      const selectedIds = applySelectionMode(state.selectedIds, ids, mode)
      return {
        selectedIds,
        focusedId: selectedIds.at(-1) ?? null,
      }
    }),

  clearSelection: () => set({ selectedIds: [], focusedId: null, marquee: null }),

  setFocusedId: (focusedId) => set({ focusedId }),
  setMarquee: (marquee) => set({ marquee }),

  selectInMarquee: (elements, marquee, mode = 'replace') =>
    set((state) => {
      const matchingIds = elements
        .filter(
          (element) => element.visible && !element.locked && intersects(element.bbox, marquee),
        )
        .map((element) => element.id)
      const selectedIds = applySelectionMode(state.selectedIds, matchingIds, mode)
      return {
        selectedIds,
        focusedId: selectedIds.at(-1) ?? null,
        marquee,
      }
    }),

  removeFromSelection: (ids) =>
    set((state) => {
      const removed = new Set(ids)
      const selectedIds = state.selectedIds.filter((id) => !removed.has(id))
      return {
        selectedIds,
        focusedId:
          state.focusedId && !removed.has(state.focusedId)
            ? state.focusedId
            : (selectedIds.at(-1) ?? null),
      }
    }),

  retainSelection: (validIds) =>
    set((state) => {
      const valid = new Set(validIds)
      const selectedIds = state.selectedIds.filter((id) => valid.has(id))
      return {
        selectedIds,
        focusedId:
          state.focusedId && valid.has(state.focusedId)
            ? state.focusedId
            : (selectedIds.at(-1) ?? null),
      }
    }),
}))

export type { SelectionStore }
