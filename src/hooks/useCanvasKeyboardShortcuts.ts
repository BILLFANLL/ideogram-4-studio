import { useEffect } from 'react'

import { useCanvasStore } from '@/store/canvasStore'
import { useSelectionStore } from '@/store/selectionStore'

const isEditingText = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  )
}

interface CanvasShortcutOptions {
  enabled?: boolean
  onSave?: () => void
  onOpen?: () => void
}

/** Connects Figma-style canvas and workspace commands to the editor. */
export const useCanvasKeyboardShortcuts = ({
  enabled = true,
  onSave,
  onOpen,
}: CanvasShortcutOptions = {}) => {
  useEffect(() => {
    if (!enabled) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditingText(event.target)) return

      const canvas = useCanvasStore.getState()
      const selection = useSelectionStore.getState()
      const modifier = event.metaKey || event.ctrlKey
      const key = event.key.toLowerCase()

      if (modifier && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) canvas.redo()
        else canvas.undo()
        return
      }
      if (modifier && key === 'c') {
        event.preventDefault()
        canvas.copySelection()
        return
      }
      if (modifier && key === 'v') {
        event.preventDefault()
        canvas.paste()
        return
      }
      if (modifier && key === 'd') {
        event.preventDefault()
        canvas.duplicateElements()
        return
      }
      if (modifier && key === 'g') {
        event.preventDefault()
        if (event.shiftKey) canvas.ungroupElements()
        else canvas.groupElements()
        return
      }
      if (modifier && key === 'a') {
        event.preventDefault()
        selection.selectMany(
          canvas.document.elements
            .filter((element) => element.visible && !element.locked)
            .map((element) => element.id),
        )
        return
      }
      if (modifier && key === 's') {
        event.preventDefault()
        onSave?.()
        return
      }
      if (modifier && key === 'o') {
        event.preventDefault()
        onOpen?.()
        return
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        canvas.deleteElements()
        return
      }
      if (event.key === 'Escape') selection.clearSelection()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled, onOpen, onSave])
}
