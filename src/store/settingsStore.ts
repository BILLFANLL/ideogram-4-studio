import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { AppTheme, ComfySettings, ConnectionState } from '@/types'
import { DEFAULT_COMFY_SETTINGS as SERVICE_DEFAULTS } from '@/services/settings'

export const DEFAULT_COMFY_SETTINGS: ComfySettings = { ...SERVICE_DEFAULTS }

export type ConnectionTesterResult = boolean | void | { message?: string; latency?: number }

export type ConnectionTester = (
  settings: Readonly<ComfySettings>,
) => Promise<ConnectionTesterResult>

interface SettingsStore {
  settings: ComfySettings
  theme: AppTheme
  connection: ConnectionState
  setTheme: (theme: AppTheme) => void
  updateSettings: (patch: Partial<ComfySettings>) => void
  replaceSettings: (settings: ComfySettings) => void
  resetSettings: () => void
  setConnection: (connection: ConnectionState) => void
  testConnection: (tester: ConnectionTester) => Promise<boolean>
}

let connectionTestSequence = 0

const normalizeSettings = (settings: ComfySettings): ComfySettings => ({
  ...settings,
  serverUrl: settings.serverUrl.trim().replace(/\/$/, ''),
  timeout: Math.max(1_000, Math.round(settings.timeout)),
  retry: Math.max(0, Math.round(settings.retry)),
  historyLimit: Math.max(1, Math.round(settings.historyLimit)),
})

const normalizeTheme = (theme: unknown): AppTheme => (theme === 'light' ? 'light' : 'dark')

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_COMFY_SETTINGS,
      theme: 'dark',
      connection: { status: 'idle', message: 'Not connected' },

      setTheme: (theme) => set({ theme }),

      updateSettings: (patch) =>
        set((state) => {
          connectionTestSequence += 1
          return {
            settings: normalizeSettings({ ...state.settings, ...patch }),
            connection: { status: 'idle', message: 'Settings changed' },
          }
        }),

      replaceSettings: (settings) => {
        connectionTestSequence += 1
        set({
          settings: normalizeSettings(settings),
          connection: { status: 'idle', message: 'Settings changed' },
        })
      },

      resetSettings: () => {
        connectionTestSequence += 1
        set({
          settings: DEFAULT_COMFY_SETTINGS,
          theme: 'dark',
          connection: { status: 'idle', message: 'Settings reset' },
        })
      },

      setConnection: (connection) => set({ connection }),

      testConnection: async (tester) => {
        const sequence = ++connectionTestSequence
        const startedAt = globalThis.performance?.now() ?? Date.now()
        set({ connection: { status: 'testing', message: 'Testing connection…' } })

        try {
          const result = await tester(get().settings)
          if (result === false) throw new Error('Connection test failed')

          const resultDetails = result && typeof result === 'object' ? result : undefined
          const latency =
            resultDetails?.latency ??
            Math.round((globalThis.performance?.now() ?? Date.now()) - startedAt)
          if (sequence !== connectionTestSequence) return false
          set({
            connection: {
              status: 'connected',
              message: resultDetails?.message ?? 'Connected',
              latency,
            },
          })
          return true
        } catch (error) {
          if (sequence !== connectionTestSequence) return false
          set({
            connection: {
              status: 'error',
              message: error instanceof Error ? error.message : 'Connection test failed',
            },
          })
          return false
        }
      },
    }),
    {
      name: 'ideogram-studio-settings',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ settings: state.settings, theme: state.theme }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<Pick<SettingsStore, 'settings' | 'theme'>>
        return { ...current, ...saved, theme: normalizeTheme(saved.theme) }
      },
    },
  ),
)

export type { SettingsStore }
