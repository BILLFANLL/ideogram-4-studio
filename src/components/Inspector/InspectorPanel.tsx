import { LayoutTemplate, SlidersHorizontal } from 'lucide-react'
import { useCallback, useState } from 'react'

import { useCanvasStore } from '@/store/canvasStore'
import { useSelectionStore } from '@/store/selectionStore'
import { useWorkflowStore } from '@/store/workflowStore'
import type { CanvasCreativeDirection, CanvasElement } from '@/types'

import { cn } from '../ui'
import { CanvasInspectorForm } from './CanvasInspectorForm'
import { InspectorForm } from './InspectorForm'

export function InspectorPanel() {
  const document = useCanvasStore((state) => state.document)
  const updateElement = useCanvasStore((state) => state.updateElement)
  const updateCreativeDirection = useCanvasStore((state) => state.updateCreativeDirection)
  const setWorkflowSeed = useWorkflowStore((state) => state.setSeed)
  const selectedIds = useSelectionStore((state) => state.selectedIds)
  const selectedId = selectedIds.at(-1)
  const element = document.elements.find((item) => item.id === selectedId)
  const [canvasModeForSelection, setCanvasModeForSelection] = useState<string | null>(null)
  const showingCanvas = !element || canvasModeForSelection === selectedId

  const handleElementUpdate = useCallback(
    (patch: Partial<CanvasElement>) => {
      if (selectedId) updateElement(selectedId, patch)
      if (patch.seed !== undefined) setWorkflowSeed(patch.seed)
    },
    [selectedId, setWorkflowSeed, updateElement],
  )
  const handleDirectionUpdate = useCallback(
    (patch: Partial<CanvasCreativeDirection>) => updateCreativeDirection(patch),
    [updateCreativeDirection],
  )

  return (
    <aside
      aria-label="Canvas and element inspector"
      className="glass-panel flex h-full min-h-0 w-full flex-col overflow-hidden border-l border-white/[0.065]"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-white/[0.065] px-3">
        {showingCanvas ? (
          <LayoutTemplate className="size-3.5 text-violet-300" />
        ) : (
          <SlidersHorizontal className="size-3.5 text-violet-300" />
        )}
        <span className="text-xs font-semibold text-zinc-200">Inspector</span>
        <div className="ml-auto flex rounded-lg border border-white/[0.07] bg-black/20 p-0.5">
          <button
            type="button"
            aria-pressed={showingCanvas}
            onClick={() => setCanvasModeForSelection(selectedId ?? null)}
            className={cn(
              'rounded-md px-2 py-1 text-[9px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-violet-400/60',
              showingCanvas ? 'bg-white/[0.09] text-zinc-200' : 'text-zinc-600 hover:text-zinc-300',
            )}
          >
            Canvas
          </button>
          <button
            type="button"
            disabled={!element}
            aria-pressed={!showingCanvas}
            onClick={() => setCanvasModeForSelection(null)}
            className={cn(
              'rounded-md px-2 py-1 text-[9px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-violet-400/60 disabled:cursor-not-allowed disabled:opacity-30',
              !showingCanvas
                ? 'bg-white/[0.09] text-zinc-200'
                : 'text-zinc-600 hover:text-zinc-300',
            )}
          >
            Layer{selectedIds.length > 1 ? ` · ${selectedIds.length}` : ''}
          </button>
        </div>
      </div>
      {showingCanvas ? (
        <CanvasInspectorForm
          direction={document.creativeDirection}
          onUpdate={handleDirectionUpdate}
        />
      ) : (
        element && <InspectorForm element={element} onUpdate={handleElementUpdate} />
      )}
    </aside>
  )
}
