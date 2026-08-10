import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { GenerationProgress, QualityPreset, WorkflowOptions } from '@/types'

export const DEFAULT_WORKFLOW_CONFIG: WorkflowOptions = {
  seed: 42,
  quality: 'Quality',
}

export const IDLE_GENERATION_PROGRESS: GenerationProgress = {
  phase: 'idle',
  progress: 0,
  message: 'Ready',
}

interface WorkflowStore {
  config: WorkflowOptions
  workflow: Record<string, unknown> | null
  progress: GenerationProgress
  isGenerating: boolean
  updateConfig: (patch: Partial<WorkflowOptions>) => void
  replaceConfig: (config: WorkflowOptions) => void
  setSeed: (seed: number) => void
  randomizeSeed: () => number
  setQuality: (quality: QualityPreset) => void
  setWorkflow: (workflow: Record<string, unknown> | null) => void
  setProgress: (progress: Partial<GenerationProgress>) => void
  beginGeneration: (message?: string) => void
  markQueued: (promptId: string) => void
  completeGeneration: (message?: string) => void
  failGeneration: (message: string) => void
  resetProgress: () => void
  resetWorkflow: () => void
}

const normalizeConfig = (config: Partial<WorkflowOptions>): WorkflowOptions => ({
  seed:
    typeof config.seed === 'number' && Number.isFinite(config.seed)
      ? Math.max(0, Math.round(config.seed))
      : DEFAULT_WORKFLOW_CONFIG.seed,
  quality:
    config.quality === 'Quality' || config.quality === 'Default' || config.quality === 'Turbo'
      ? config.quality
      : DEFAULT_WORKFLOW_CONFIG.quality,
})

const generationIsActive = (phase: GenerationProgress['phase']) =>
  !['idle', 'complete', 'error'].includes(phase)

export function mergeWorkflowPersistedState(
  persisted: unknown,
  current: WorkflowStore,
): WorkflowStore {
  const restored =
    persisted && typeof persisted === 'object'
      ? (persisted as { config?: Partial<WorkflowOptions> })
      : {}
  return {
    ...current,
    ...(restored.config
      ? {
          config: normalizeConfig({
            ...DEFAULT_WORKFLOW_CONFIG,
            ...restored.config,
          }),
        }
      : {}),
  }
}

export const useWorkflowStore = create<WorkflowStore>()(
  persist(
    (set, get) => ({
      config: DEFAULT_WORKFLOW_CONFIG,
      workflow: null,
      progress: IDLE_GENERATION_PROGRESS,
      isGenerating: false,

      updateConfig: (patch) =>
        set((state) => ({
          config: normalizeConfig({ ...state.config, ...patch }),
        })),

      replaceConfig: (config) => set({ config: normalizeConfig(config) }),

      setSeed: (seed) =>
        set((state) => ({
          config: normalizeConfig({ ...state.config, seed }),
        })),

      randomizeSeed: () => {
        const seed = Math.floor(Math.random() * 2_147_483_647)
        get().setSeed(seed)
        return seed
      },

      setQuality: (quality) => set((state) => ({ config: { ...state.config, quality } })),
      setWorkflow: (workflow) => set({ workflow }),

      setProgress: (progress) =>
        set((state) => {
          const next = {
            ...state.progress,
            ...progress,
            progress:
              progress.progress === undefined
                ? state.progress.progress
                : Math.min(100, Math.max(0, progress.progress)),
          }
          return {
            progress: next,
            isGenerating: generationIsActive(next.phase),
          }
        }),

      beginGeneration: (message = 'Compiling prompt…') =>
        set({
          progress: { phase: 'compiling', progress: 5, message },
          isGenerating: true,
        }),

      markQueued: (promptId) =>
        set({
          progress: {
            phase: 'queued',
            progress: 15,
            message: 'Queued in ComfyUI',
            promptId,
          },
          isGenerating: true,
        }),

      completeGeneration: (message = 'Generation complete') =>
        set((state) => ({
          progress: {
            ...state.progress,
            phase: 'complete',
            progress: 100,
            message,
          },
          isGenerating: false,
        })),

      failGeneration: (message) =>
        set((state) => ({
          progress: {
            ...state.progress,
            phase: 'error',
            message,
          },
          isGenerating: false,
        })),

      resetProgress: () => set({ progress: IDLE_GENERATION_PROGRESS, isGenerating: false }),

      resetWorkflow: () =>
        set({
          config: DEFAULT_WORKFLOW_CONFIG,
          workflow: null,
          progress: IDLE_GENERATION_PROGRESS,
          isGenerating: false,
        }),
    }),
    {
      name: 'ideogram-studio-workflow',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ config: state.config }),
      merge: mergeWorkflowPersistedState,
    },
  ),
)

export type { WorkflowStore }
