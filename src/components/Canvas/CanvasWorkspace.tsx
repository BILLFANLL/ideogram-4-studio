import { useCallback, useRef } from 'react'
import { useDrop } from 'react-dnd'
import { Maximize2 } from 'lucide-react'
import type { BBox, DragItem, ElementType } from '@/types'
import { useCanvasStore, useSelectionStore } from '@/store'
import { STUDIO_DRAG_TYPE } from '@/components/Sidebar/DraggableComponent'
import { CanvasControls } from './CanvasControls'
import { CanvasElementView } from './CanvasElementView'
import { CanvasGuides } from './CanvasGuides'
import { useCanvasNavigation } from './useCanvasNavigation'
import { useElementInteractions } from './useElementInteractions'

const sizes: Partial<Record<ElementType, Pick<BBox, 'width' | 'height'>>> = {
  'text-region': { width: 360, height: 100 },
  background: { width: 720, height: 720 },
  frame: { width: 640, height: 640 },
}

export function CanvasWorkspace() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const artboardRef = useRef<HTMLDivElement | null>(null)
  const document = useCanvasStore((state) => state.document)
  const addElement = useCanvasStore((state) => state.addElement)
  const updateElements = useCanvasStore((state) => state.updateElements)
  const setZoom = useCanvasStore((state) => state.setZoom)
  const toggleGrid = useCanvasStore((state) => state.toggleGrid)
  const toggleGuides = useCanvasStore((state) => state.toggleGuides)
  const toggleSnap = useCanvasStore((state) => state.toggleSnapToGrid)
  const selectedIds = useSelectionStore((state) => state.selectedIds)
  const focusedId = useSelectionStore((state) => state.focusedId)
  const marquee = useSelectionStore((state) => state.marquee)
  const selectOnly = useSelectionStore((state) => state.selectOnly)
  const toggleSelection = useSelectionStore((state) => state.toggle)
  const viewport = document.viewport
  const navigation = useCanvasNavigation(containerRef, artboardRef)

  const interactions = useElementInteractions({
    elements: document.elements,
    selectedIds,
    zoom: viewport.zoom,
    snapToGrid: viewport.snapToGrid,
    gridSize: viewport.gridSize,
    selectOnly: (id) => selectOnly(id),
    toggleSelection,
    commitBBoxes: (updates) => {
      const byId = new Map(updates.map((item) => [item.id, item.bbox]))
      updateElements(
        updates.map((item) => item.id),
        (element) => ({ bbox: byId.get(element.id) }),
      )
    },
  })

  const [, drop] = useDrop<DragItem>(
    () => ({
      accept: STUDIO_DRAG_TYPE,
      drop: (item, monitor) => {
        const offset = monitor.getClientOffset()
        if (!offset) return
        const point = navigation.pointInCanvas(offset.x, offset.y)
        const size = sizes[item.type] ?? { width: 260, height: 220 }
        const id = addElement(item.type, {
          bbox: { x: point.x - size.width / 2, y: point.y - size.height / 2, ...size },
        })
        selectOnly(id)
      },
    }),
    [addElement, navigation.pointInCanvas, selectOnly],
  )

  const setContainer = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node
      drop(node)
    },
    [drop],
  )

  return (
    <main
      ref={setContainer}
      className="relative min-w-0 overflow-hidden bg-[#090a0e]"
      onPointerDown={navigation.onWorkspacePointerDown}
      onPointerMove={navigation.onPointerMove}
      onPointerUp={navigation.onPointerUp}
      onWheel={navigation.onWheel}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage: 'radial-gradient(var(--studio-canvas-dot) .7px, transparent .7px)',
          backgroundSize: `${20 * viewport.zoom}px ${20 * viewport.zoom}px`,
          backgroundPosition: `${viewport.pan.x}px ${viewport.pan.y}px`,
        }}
      />
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-md border border-white/[.06] bg-black/25 px-2 py-1 text-[10px] text-zinc-600">
        <Maximize2 size={10} /> Infinite canvas
      </div>
      <div
        ref={artboardRef}
        className="absolute left-1/2 top-1/2 overflow-hidden shadow-[0_28px_100px_rgba(0,0,0,.6),0_0_0_1px_rgba(255,255,255,.12)]"
        style={{
          width: document.width,
          height: document.height,
          background: document.background,
          transform: `translate(-50%, -50%) translate(${viewport.pan.x}px, ${viewport.pan.y}px) scale(${viewport.zoom})`,
          transformOrigin: 'center',
        }}
        onPointerDown={navigation.onArtboardPointerDown}
      >
        <CanvasGuides
          width={document.width}
          height={document.height}
          showGrid={viewport.showGrid}
          showGuides={viewport.showGuides}
          gridSize={viewport.gridSize}
        />
        {document.elements.map((element) => {
          const draftBBox = interactions.draftBBoxes[element.id]
          return (
            <CanvasElementView
              key={element.id}
              element={draftBBox ? { ...element, bbox: draftBBox } : element}
              selected={selectedIds.includes(element.id)}
              primary={focusedId === element.id}
              zoom={viewport.zoom}
              onPointerDown={interactions.beginMove}
              onResizeStart={interactions.beginResize}
            />
          )
        })}
        {marquee && (
          <div
            className="pointer-events-none absolute z-[10000] border border-sky-300 bg-sky-400/10"
            style={marquee}
          />
        )}
        {!document.elements.length && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="mx-auto mb-3 h-12 w-12 rounded-2xl border border-dashed border-white/15 bg-white/[.025]" />
              <p className="text-sm font-medium text-zinc-500">Drop a region to compose</p>
              <p className="mt-1 text-[11px] text-zinc-700">
                Native Ideogram layers compile into Structured Prompt live
              </p>
            </div>
          </div>
        )}
      </div>
      <CanvasControls
        zoom={viewport.zoom}
        grid={viewport.showGrid}
        guides={viewport.showGuides}
        snap={viewport.snapToGrid}
        onZoomIn={() => setZoom(viewport.zoom * 1.2)}
        onZoomOut={() => setZoom(viewport.zoom / 1.2)}
        onFit={navigation.fitCanvas}
        onToggleGrid={toggleGrid}
        onToggleGuides={toggleGuides}
        onToggleSnap={toggleSnap}
      />
    </main>
  )
}
