import { useShallow } from 'zustand/react/shallow'

import { useCanvasStore } from '@/store/canvasStore'
import { useHistoryStore } from '@/store/historyStore'
import { useSelectionStore } from '@/store/selectionStore'
import { useWorkflowStore } from '@/store/workflowStore'

export const useCanvasDocument = () => useCanvasStore((state) => state.document)

export const useCanvasViewport = () => useCanvasStore((state) => state.document.viewport)

export const useSelectedElements = () => {
  const selectedIds = useSelectionStore((state) => state.selectedIds)
  return useCanvasStore(
    useShallow((state) => {
      const selected = new Set(selectedIds)
      return state.document.elements.filter((element) => selected.has(element.id))
    }),
  )
}

export const useUndoState = () =>
  useCanvasStore(
    useShallow((state) => ({
      canUndo: state.canUndo,
      canRedo: state.canRedo,
      undo: state.undo,
      redo: state.redo,
    })),
  )

export const useGenerationState = () =>
  useWorkflowStore(
    useShallow((state) => ({
      config: state.config,
      progress: state.progress,
      isGenerating: state.isGenerating,
    })),
  )

export const useLatestGeneration = () => useHistoryStore((state) => state.latest)
