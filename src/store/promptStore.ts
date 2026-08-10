import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { PromptState as PromptData, PromptView, StructuredPrompt } from '@/types'

export const EMPTY_STRUCTURED_PROMPT: StructuredPrompt = {
  high_level_description: '',
  compositional_deconstruction: {
    background: '',
    elements: [],
  },
}

interface PromptStore extends PromptData {
  setRawPrompt: (rawPrompt: string) => void
  setStructuredPrompt: (structuredPrompt: StructuredPrompt) => void
  setRenderedPrompt: (renderedPrompt: string) => void
  setSystemTemplate: (systemTemplate: string) => void
  setView: (view: PromptView) => void
  setCompiledPrompt: (prompt: {
    rawPrompt: string
    structuredPrompt: StructuredPrompt
    renderedPrompt: string
  }) => void
  resetPrompt: () => void
}

const initialPromptState = (): PromptData => ({
  rawPrompt: '',
  structuredPrompt: structuredClone(EMPTY_STRUCTURED_PROMPT),
  renderedPrompt: '',
  systemTemplate: '',
  view: 'json',
})

export const usePromptStore = create<PromptStore>()(
  persist(
    (set) => ({
      ...initialPromptState(),
      setRawPrompt: (rawPrompt) => set({ rawPrompt }),
      setStructuredPrompt: (structuredPrompt) => set({ structuredPrompt }),
      setRenderedPrompt: (renderedPrompt) => set({ renderedPrompt }),
      setSystemTemplate: (systemTemplate) => set({ systemTemplate }),
      setView: (view) => set({ view }),
      setCompiledPrompt: (prompt) => set(prompt),
      resetPrompt: () => set(initialPromptState()),
    }),
    {
      name: 'ideogram-studio-prompt',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        rawPrompt: state.rawPrompt,
        structuredPrompt: state.structuredPrompt,
        renderedPrompt: state.renderedPrompt,
        systemTemplate: state.systemTemplate,
        view: state.view,
      }),
    },
  ),
)

export type { PromptStore }
