import { useEffect } from 'react'
import { IDEOGRAM4_SYSTEM_PROMPT, buildPromptArtifacts } from '@/services/prompt'
import { useCanvasStore, usePromptStore } from '@/store'

/** Keeps every Prompt Preview representation derived from the same canvas snapshot. */
export function usePromptSync() {
  const elements = useCanvasStore((state) => state.document.elements)
  const name = useCanvasStore((state) => state.document.name)
  const width = useCanvasStore((state) => state.document.width)
  const height = useCanvasStore((state) => state.document.height)
  const background = useCanvasStore((state) => state.document.background)
  const creativeDirection = useCanvasStore((state) => state.document.creativeDirection)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const document = {
        ...useCanvasStore.getState().document,
        elements,
        name,
        width,
        height,
        background,
        creativeDirection,
      }
      const artifacts = buildPromptArtifacts(document)
      usePromptStore.getState().setSystemTemplate(IDEOGRAM4_SYSTEM_PROMPT)
      usePromptStore.getState().setCompiledPrompt({
        rawPrompt: artifacts.rawPrompt,
        structuredPrompt: artifacts.structuredPrompt,
        renderedPrompt: artifacts.renderedPrompt,
      })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [background, creativeDirection, elements, height, name, width])
}
