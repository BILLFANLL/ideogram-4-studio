import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { GenerationRecord } from '@/types'

import { useSettingsStore } from './settingsStore'

interface HistoryStore {
  records: GenerationRecord[]
  latest: GenerationRecord | null
  addRecord: (record: GenerationRecord) => void
  replaceRecords: (records: GenerationRecord[]) => void
  removeRecord: (id: string) => void
  clearHistory: () => void
  trimToLimit: (limit?: number) => void
  getRecord: (id: string) => GenerationRecord | undefined
}

const configuredLimit = () => Math.max(1, useSettingsStore.getState().settings.historyLimit)

const newestFirst = (records: GenerationRecord[]) =>
  [...records].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  )

export function mergeHistoryPersistedState(
  persisted: unknown,
  current: HistoryStore,
): HistoryStore {
  const restored =
    persisted && typeof persisted === 'object' ? (persisted as Partial<HistoryStore>) : {}
  const records = newestFirst(Array.isArray(restored.records) ? restored.records : []).slice(
    0,
    configuredLimit(),
  )
  return { ...current, records, latest: records[0] ?? null }
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      records: [],
      latest: null,

      addRecord: (record) =>
        set((state) => {
          const records = newestFirst([
            record,
            ...state.records.filter((item) => item.id !== record.id),
          ]).slice(0, configuredLimit())
          return { records, latest: records[0] ?? null }
        }),

      replaceRecords: (incoming) =>
        set(() => {
          const records = newestFirst(incoming).slice(0, configuredLimit())
          return { records, latest: records[0] ?? null }
        }),

      removeRecord: (id) =>
        set((state) => {
          const records = state.records.filter((record) => record.id !== id)
          return { records, latest: records[0] ?? null }
        }),

      clearHistory: () => set({ records: [], latest: null }),

      trimToLimit: (limit = configuredLimit()) =>
        set((state) => {
          const records = state.records.slice(0, Math.max(1, limit))
          return { records, latest: records[0] ?? null }
        }),

      getRecord: (id) => get().records.find((record) => record.id === id),
    }),
    {
      name: 'ideogram-studio-history',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ records: state.records }),
      merge: mergeHistoryPersistedState,
    },
  ),
)

useSettingsStore.subscribe((state, previousState) => {
  if (state.settings.historyLimit !== previousState.settings.historyLimit) {
    useHistoryStore.getState().trimToLimit(state.settings.historyLimit)
  }
})

export type { HistoryStore }
