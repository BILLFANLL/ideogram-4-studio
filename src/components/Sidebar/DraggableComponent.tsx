import { useCallback } from 'react'
import { useDrag } from 'react-dnd'
import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { DragItem } from '../../types'
import { useCanvasStore } from '../../store/canvasStore'
import { cn } from '../ui'
import type { ElementDefinition } from './elementMeta'

/** Shared item type consumed by the infinite canvas drop target. */
export const STUDIO_DRAG_TYPE = 'studio-component'

interface DraggableComponentProps {
  definition: ElementDefinition
}

export function DraggableComponent({ definition }: DraggableComponentProps) {
  const addElement = useCanvasStore((state) => state.addElement)
  const canvasWidth = useCanvasStore((state) => state.document.width)
  const canvasHeight = useCanvasStore((state) => state.document.height)
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: STUDIO_DRAG_TYPE,
      item: {
        kind: STUDIO_DRAG_TYPE,
        type: definition.type,
        label: definition.label,
      } satisfies DragItem,
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    }),
    [definition],
  )
  const dragRef = useCallback(
    (node: HTMLButtonElement | null) => {
      drag(node)
    },
    [drag],
  )
  const Icon = definition.icon

  return (
    <motion.button
      ref={dragRef}
      type="button"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      aria-label={`Drag ${definition.label} to canvas`}
      title="Drag to position, or click to add at canvas center"
      onClick={() =>
        addElement(definition.type, {
          bbox: { x: canvasWidth / 2 - 140, y: canvasHeight / 2 - 110 },
        })
      }
      className={cn(
        'group relative flex min-h-20 cursor-grab flex-col items-start justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.035] p-2.5 text-left outline-none transition hover:border-violet-400/30 hover:bg-white/[0.065] focus-visible:ring-2 focus-visible:ring-violet-400/60 active:cursor-grabbing',
        isDragging && 'scale-[0.98] opacity-35',
      )}
    >
      <span className="absolute -right-5 -top-5 size-12 rounded-full bg-violet-500/0 blur-xl transition group-hover:bg-violet-500/20" />
      <span className="flex w-full items-start justify-between">
        <span className="grid size-7 place-items-center rounded-lg border border-white/[0.08] bg-black/25">
          <Icon aria-hidden className={cn('size-3.5', definition.accent)} />
        </span>
        <GripVertical
          aria-hidden
          className="size-3.5 text-zinc-700 transition group-hover:text-zinc-500"
        />
      </span>
      <span className="mt-2 text-[11px] font-medium leading-tight text-zinc-300">
        {definition.label}
      </span>
    </motion.button>
  )
}
