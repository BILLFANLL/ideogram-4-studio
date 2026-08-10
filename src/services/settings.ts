import type { ComfySettings } from '@/types'

export const SETTINGS_STORAGE_KEY = 'ideogram4-studio:settings:v1'

const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | boolean | undefined> })
  .env

export const DEFAULT_COMFY_SETTINGS: Readonly<ComfySettings> = Object.freeze({
  serverUrl: (viteEnv?.VITE_COMFY_SERVER_URL as string | undefined) ?? 'http://127.0.0.1:8188',
  apiKey: '',
  timeout: 120_000,
  reconnect: true,
  retry: 3,
  historyLimit: 50,
  proxy: (viteEnv?.VITE_COMFY_PROXY as string | undefined) ?? '',
})

function finiteInteger(value: unknown, fallback: number, minimum: number, maximum: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(maximum, Math.max(minimum, Math.round(value)))
}

function stringValue(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value.trim() : fallback
}

export function normalizeSettings(input: Partial<ComfySettings> = {}): ComfySettings {
  return {
    serverUrl: stringValue(input.serverUrl, DEFAULT_COMFY_SETTINGS.serverUrl),
    apiKey: stringValue(input.apiKey, DEFAULT_COMFY_SETTINGS.apiKey),
    timeout: finiteInteger(input.timeout, DEFAULT_COMFY_SETTINGS.timeout, 1_000, 30 * 60_000),
    reconnect:
      typeof input.reconnect === 'boolean' ? input.reconnect : DEFAULT_COMFY_SETTINGS.reconnect,
    retry: finiteInteger(input.retry, DEFAULT_COMFY_SETTINGS.retry, 0, 10),
    historyLimit: finiteInteger(input.historyLimit, DEFAULT_COMFY_SETTINGS.historyLimit, 1, 500),
    proxy: stringValue(input.proxy, DEFAULT_COMFY_SETTINGS.proxy),
  }
}

function localStorageOrUndefined(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

export function loadSettings(
  storage: Storage | undefined = localStorageOrUndefined(),
): ComfySettings {
  if (!storage) return normalizeSettings()
  try {
    const serialized = storage.getItem(SETTINGS_STORAGE_KEY)
    if (!serialized) return normalizeSettings()
    const value: unknown = JSON.parse(serialized)
    return value && typeof value === 'object'
      ? normalizeSettings(value as Partial<ComfySettings>)
      : normalizeSettings()
  } catch {
    return normalizeSettings()
  }
}

export function saveSettings(
  settings: ComfySettings,
  storage: Storage | undefined = localStorageOrUndefined(),
): ComfySettings {
  const normalized = normalizeSettings(settings)
  storage?.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized))
  return normalized
}

export function clearSettings(storage: Storage | undefined = localStorageOrUndefined()): void {
  storage?.removeItem(SETTINGS_STORAGE_KEY)
}

/** A safe representation for diagnostics; credentials and API keys are never exposed. */
export function redactSettings(settings: ComfySettings): ComfySettings {
  let serverUrl = settings.serverUrl
  try {
    const parsed = new URL(serverUrl)
    parsed.username = parsed.username ? '***' : ''
    parsed.password = parsed.password ? '***' : ''
    serverUrl = parsed.toString()
  } catch {
    // Keep non-URL values unchanged so the validation error remains diagnosable.
  }
  return { ...settings, serverUrl, apiKey: settings.apiKey ? '***' : '' }
}
