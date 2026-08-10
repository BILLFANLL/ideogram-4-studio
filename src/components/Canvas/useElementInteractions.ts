import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { BBox, CanvasElement } from '@/types'
import type { ResizeHandle } from './CanvasElementView'

interface InteractionOptions {
  elements: CanvasElement[]
  selectedIds: string[]
  zoom: number
  snapToGrid: boolean
  gridSize: number
  selectOnly: (id: string) => void
  toggleSelection: (id: string) => void
  commitBBoxes: (updates: Array<{ id: string; bbox: BBox }>) => void
}

interface ActiveInteraction {
  pointerId: number
  kind: 'move' | 'resize'
  startX: number
  startY: number
  initial: Map<string, BBox>
  handle?: ResizeHandle
}

const snap = (value: number, enabled: boolean, size: number) =>
  enabled ? Math.round(value / size) * size : Math.round(value)

function withDescendants(elements: CanvasElement[], ids: string[]): Set<string> {
  const expanded = new Set(ids)
  let changed = true
  while (changed) {
    changed = false
    elements.forEach((element) => {
      if (element.parentId && expanded.has(element.parentId) && !expanded.has(element.id)) {
        expanded.add(element.id)
        changed = true
      }
    })
  }
  return expanded
}

function resizedBox(box: BBox, dx: number, dy: number, handle: ResizeHandle): BBox {
  const minimum = 24
  let { x, y, width, height } = box
  if (handle.includes('e')) width = Math.max(minimum, width + dx)
  if (handle.includes('s')) height = Math.max(minimum, height + dy)
  if (handle.includes('w')) {
    const nextWidth = Math.max(minimum, width - dx)
    x += width - nextWidth
    width = nextWidth
  }
  if (handle.includes('n')) {
    const nextHeight = Math.max(minimum, height - dy)
    y += height - nextHeight
    height = nextHeight
  }
  return { x, y, width, height }
}

export function useElementInteractions(options: InteractionOptions) {
  const optionsRef = useRef(options)
  const activeRef = useRef<ActiveInteraction | null>(null)
  const [draft, setDraft] = useState<Record<string, BBox>>({})

  useEffect(() => {
    optionsRef.current = options
  }, [options])

  const finish = useCallback(() => {
    const updates = Object.entries(draft).map(([id, bbox]) => ({ id, bbox }))
    if (updates.length) optionsRef.current.commitBBoxes(updates)
    activeRef.current = null
    setDraft({})
  }, [draft])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const active = activeRef.current
      if (!active || event.pointerId !== active.pointerId) return
      const current = optionsRef.current
      const dx = (event.clientX - active.startX) / current.zoom
      const dy = (event.clientY - active.startY) / current.zoom
      const next: Record<string, BBox> = {}
      active.initial.forEach((box, id) => {
        const raw =
          active.kind === 'move'
            ? { ...box, x: box.x + dx, y: box.y + dy }
            : resizedBox(box, dx, dy, active.handle ?? 'se')
        next[id] = {
          x: snap(raw.x, current.snapToGrid, current.gridSize),
          y: snap(raw.y, current.snapToGrid, current.gridSize),
          width: snap(raw.width, current.snapToGrid, current.gridSize),
          height: snap(raw.height, current.snapToGrid, current.gridSize),
        }
      })
      setDraft(next)
    }
    const onUp = (event: PointerEvent) => {
      if (activeRef.current?.pointerId === event.pointerId) finish()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [finish])

  const beginMove = useCallback((event: ReactPointerEvent, element: CanvasElement) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const current = optionsRef.current
    if (event.shiftKey) current.toggleSelection(element.id)
    else if (!current.selectedIds.includes(element.id)) current.selectOnly(element.id)
    if (element.locked) return

    const movingIds = withDescendants(
      current.elements,
      current.selectedIds.includes(element.id) ? current.selectedIds : [element.id],
    )
    const initial = new Map<string, BBox>()
    current.elements.forEach((item) => {
      if (movingIds.has(item.id) && !item.locked) initial.set(item.id, { ...item.bbox })
    })
    activeRef.current = {
      pointerId: event.pointerId,
      kind: 'move',
      startX: event.clientX,
      startY: event.clientY,
      initial,
    }
  }, [])

  const beginResize = useCallback(
    (event: ReactPointerEvent, element: CanvasElement, handle: ResizeHandle) => {
      event.preventDefault()
      event.stopPropagation()
      if (element.locked || event.button !== 0) return
      activeRef.current = {
        pointerId: event.pointerId,
        kind: 'resize',
        startX: event.clientX,
        startY: event.clientY,
        initial: new Map([[element.id, { ...element.bbox }]]),
        handle,
      }
    },
    [],
  )

  return { draftBBoxes: draft, beginMove, beginResize }
}
