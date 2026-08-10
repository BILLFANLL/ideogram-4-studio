import type { PointerEvent as ReactPointerEvent } from 'react'
import { LockKeyhole } from 'lucide-react'
import { motion } from 'framer-motion'
import type { CanvasElement } from '@/types'
import { ElementVisual } from './ElementVisual'

export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

interface CanvasElementViewProps {
  element: CanvasElement
  selected: boolean
  primary: boolean
  zoom: number
  onPointerDown: (event: ReactPointerEvent, element: CanvasElement) => void
  onResizeStart: (event: ReactPointerEvent, element: CanvasElement, handle: ResizeHandle) => void
}

const handles: Array<{ id: ResizeHandle; className: string; cursor: string }> = [
  { id: 'nw', className: '-left-1 -top-1', cursor: 'nwse-resize' },
  { id: 'n', className: 'left-1/2 -top-1 -translate-x-1/2', cursor: 'ns-resize' },
  { id: 'ne', className: '-right-1 -top-1', cursor: 'nesw-resize' },
  { id: 'e', className: '-right-1 top-1/2 -translate-y-1/2', cursor: 'ew-resize' },
  { id: 'se', className: '-bottom-1 -right-1', cursor: 'nwse-resize' },
  { id: 's', className: '-bottom-1 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { id: 'sw', className: '-bottom-1 -left-1', cursor: 'nesw-resize' },
  { id: 'w', className: '-left-1 top-1/2 -translate-y-1/2', cursor: 'ew-resize' },
]

export function CanvasElementView({
  element,
  selected,
  primary,
  zoom,
  onPointerDown,
  onResizeStart,
}: CanvasElementViewProps) {
  if (!element.visible) return null
  const isEditorGroup = element.type === 'group'

  return (
    <motion.div
      data-canvas-element={element.id}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: element.opacity, scale: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="group absolute select-none"
      style={{
        left: element.bbox.x,
        top: element.bbox.y,
        width: element.bbox.width,
        height: element.bbox.height,
        zIndex: element.zIndex,
        rotate: `${element.rotation}deg`,
        borderRadius: element.style.borderRadius,
        cursor: element.locked ? 'not-allowed' : 'move',
        touchAction: 'none',
      }}
      onPointerDown={(event) => onPointerDown(event, element)}
    >
      {!isEditorGroup && <ElementVisual element={element} />}

      {selected && (
        <div
          className={`pointer-events-none absolute -inset-px rounded-[inherit] border ${
            primary ? 'border-violet-400' : 'border-sky-400'
          }`}
          style={{ boxShadow: `0 0 0 ${1 / zoom}px rgba(9,10,14,.75)` }}
        />
      )}

      {selected &&
        !element.locked &&
        !isEditorGroup &&
        handles.map((handle) => (
          <button
            key={handle.id}
            type="button"
            aria-label={`Resize ${handle.id}`}
            className={`absolute z-20 h-2 w-2 rounded-[2px] border border-[#0b0c10] bg-white shadow ${handle.className}`}
            style={{ cursor: handle.cursor, transform: `scale(${1 / zoom})` }}
            onPointerDown={(event) => onResizeStart(event, element, handle.id)}
          />
        ))}

      {element.locked && selected && (
        <span
          className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-400"
          style={{ transform: `scale(${1 / zoom})` }}
        >
          <LockKeyhole size={9} />
        </span>
      )}
    </motion.div>
  )
}
