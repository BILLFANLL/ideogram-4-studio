import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import type { ComfyImageRef, ComfySettings } from '@/types'

export type SystemStatsResponse = Record<string, unknown>

export interface ConnectionTestResult {
  ok: boolean
  status: 'connected' | 'error'
  message: string
  latency: number
  stats?: SystemStatsResponse
}

export interface ComfyHistoryStatus {
  completed?: boolean
  status_str?: string
  messages?: unknown[]
}

export interface ComfyHistoryEntry {
  outputs?: Record<string, { images?: ComfyImageRef[]; [key: string]: unknown }>
  status?: ComfyHistoryStatus
  [key: string]: unknown
}

export type ComfyHistoryResponse = Record<string, ComfyHistoryEntry>

export interface PollOptions {
  intervalMs?: number
  signal?: AbortSignal
  onPoll?: (entry: ComfyHistoryEntry | undefined) => void
}

export class ComfyApiError extends Error {
  readonly status?: number
  readonly code?: string
  readonly retriable: boolean

  constructor(message: string, status?: number, code?: string, retriable = false) {
    super(message)
    this.name = 'ComfyApiError'
    this.status = status
    this.code = code
    this.retriable = retriable
  }
}

interface EndpointConfig {
  baseURL: string
  auth?: { username: string; password: string }
}

interface QueueResponse {
  prompt_id?: unknown
  error?: unknown
  node_errors?: unknown
}

function decodeCredential(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function parseAbsoluteUrl(value: string): EndpointConfig | undefined {
  if (!/^https?:\/\//i.test(value)) return undefined
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new ComfyApiError('The ComfyUI URL is invalid.')
  }
  const auth = url.username
    ? { username: decodeCredential(url.username), password: decodeCredential(url.password) }
    : undefined
  url.username = ''
  url.password = ''
  return { baseURL: url.toString().replace(/\/$/, ''), auth }
}

/** Proxy is an HTTP base URL override (for example `/comfy-api`), not an Axios proxy option. */
export function resolveComfyEndpoint(settings: ComfySettings): EndpointConfig {
  const server = settings.serverUrl.trim()
  const proxy = settings.proxy.trim()
  if (!server && !proxy) throw new ComfyApiError('Enter a ComfyUI Server URL.')

  const serverEndpoint = parseAbsoluteUrl(server)
  const selected = proxy || server
  const selectedEndpoint = parseAbsoluteUrl(selected)
  const baseURL = (selectedEndpoint?.baseURL ?? selected).replace(/\/$/, '')
  if (!baseURL) throw new ComfyApiError('Enter a valid ComfyUI Server URL.')
  return { baseURL, auth: selectedEndpoint?.auth ?? serverEndpoint?.auth }
}

function errorMessage(data: unknown): string | undefined {
  if (typeof data === 'string' && data.trim()) return data.trim().slice(0, 500)
  if (!data || typeof data !== 'object') return undefined
  const record = data as Record<string, unknown>
  if (typeof record.message === 'string') return record.message.slice(0, 500)
  if (typeof record.error === 'string') return record.error.slice(0, 500)
  if (record.error && typeof record.error === 'object') {
    const nested = record.error as Record<string, unknown>
    if (typeof nested.message === 'string') return nested.message.slice(0, 500)
  }
  return undefined
}

function normalizeError(reason: unknown): ComfyApiError {
  if (reason instanceof ComfyApiError) return reason
  if (axios.isAxiosError(reason)) {
    const status = reason.response?.status
    const aborted = reason.code === 'ERR_CANCELED'
    const timedOut = reason.code === 'ECONNABORTED' || reason.code === 'ETIMEDOUT'
    const retriable =
      !aborted && (status === undefined || status === 408 || status === 429 || status >= 500)
    const fallback = aborted
      ? 'The ComfyUI request was cancelled.'
      : timedOut
        ? 'The ComfyUI request timed out.'
        : status
          ? `ComfyUI returned HTTP ${status}.`
          : 'Could not reach the ComfyUI server.'
    return new ComfyApiError(
      errorMessage(reason.response?.data) ?? fallback,
      status,
      reason.code,
      retriable,
    )
  }
  return new ComfyApiError(reason instanceof Error ? reason.message : 'Unknown ComfyUI error.')
}

function wait(milliseconds: number, signal?: AxiosRequestConfig['signal']): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ComfyApiError('The ComfyUI request was cancelled.', undefined, 'ERR_CANCELED'))
      return
    }
    const timer = globalThis.setTimeout(resolve, milliseconds)
    signal?.addEventListener?.(
      'abort',
      () => {
        globalThis.clearTimeout(timer)
        reject(new ComfyApiError('The ComfyUI request was cancelled.', undefined, 'ERR_CANCELED'))
      },
      { once: true },
    )
  })
}

function isImageRef(value: unknown): value is ComfyImageRef {
  if (!value || typeof value !== 'object') return false
  const image = value as Record<string, unknown>
  return (
    typeof image.filename === 'string' &&
    typeof image.subfolder === 'string' &&
    typeof image.type === 'string'
  )
}

export function collectImages(entry: ComfyHistoryEntry): ComfyImageRef[] {
  const images = Object.values(entry.outputs ?? {}).flatMap((output) =>
    Array.isArray(output.images) ? output.images.filter(isImageRef) : [],
  )
  const unique = new Map(
    images.map((image) => [`${image.type}/${image.subfolder}/${image.filename}`, image]),
  )
  return [...unique.values()]
}

function readHistoryEntry(
  response: ComfyHistoryResponse | ComfyHistoryEntry,
  promptId: string,
): ComfyHistoryEntry | undefined {
  if ('outputs' in response || 'status' in response) return response as ComfyHistoryEntry
  return (response as ComfyHistoryResponse)[promptId]
}

function executionError(entry: ComfyHistoryEntry): string | undefined {
  if (entry.status?.status_str !== 'error') return undefined
  const message = entry.status.messages?.find(
    (item) => Array.isArray(item) && item[0] === 'execution_error',
  )
  return message
    ? `ComfyUI execution failed: ${JSON.stringify(message).slice(0, 500)}`
    : 'ComfyUI execution failed.'
}

export class ComfyClient {
  private readonly client: AxiosInstance
  private readonly retries: number
  private readonly reconnect: boolean
  private readonly timeout: number

  constructor(settings: ComfySettings) {
    const endpoint = resolveComfyEndpoint(settings)
    if (!Number.isFinite(settings.timeout) || settings.timeout <= 0) {
      throw new ComfyApiError('Timeout must be greater than zero.')
    }
    this.timeout = Math.round(settings.timeout)
    this.retries = Math.max(0, Math.min(10, Math.round(settings.retry)))
    this.reconnect = settings.reconnect

    const headers: Record<string, string> = { Accept: 'application/json' }
    if (settings.apiKey.trim()) {
      headers['X-API-Key'] = settings.apiKey.trim()
      if (!endpoint.auth) headers.Authorization = `Bearer ${settings.apiKey.trim()}`
    }
    this.client = axios.create({
      baseURL: endpoint.baseURL,
      timeout: this.timeout,
      headers,
      auth: endpoint.auth,
    })
  }

  private async request<T>(config: AxiosRequestConfig, retryNetworkErrors = true): Promise<T> {
    let attempt = 0
    while (true) {
      try {
        const response = await this.client.request<T>(config)
        return response.data
      } catch (reason) {
        const error = normalizeError(reason)
        const networkRetryAllowed = retryNetworkErrors || error.status !== undefined
        if (attempt >= this.retries || !error.retriable || !networkRetryAllowed) throw error
        await wait(Math.min(250 * 2 ** attempt, 2_000), config.signal)
        attempt += 1
      }
    }
  }

  systemStats(signal?: AbortSignal): Promise<SystemStatsResponse> {
    return this.request<SystemStatsResponse>({ method: 'GET', url: 'system_stats', signal })
  }

  objectInfo<T = Record<string, unknown>>(nodeName?: string, signal?: AbortSignal): Promise<T> {
    const suffix = nodeName ? `/${encodeURIComponent(nodeName)}` : ''
    return this.request<T>({ method: 'GET', url: `object_info${suffix}`, signal })
  }

  async queue(workflow: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
    const response = await this.request<QueueResponse>(
      { method: 'POST', url: 'prompt', data: { prompt: workflow }, signal },
      false,
    )
    if (typeof response.prompt_id !== 'string' || !response.prompt_id) {
      const detail = errorMessage(response.error) ?? errorMessage(response.node_errors)
      throw new ComfyApiError(detail ?? 'ComfyUI did not return a prompt id.')
    }
    return response.prompt_id
  }

  history(promptId: string, signal?: AbortSignal): Promise<ComfyHistoryResponse> {
    return this.request<ComfyHistoryResponse>({
      method: 'GET',
      url: `history/${encodeURIComponent(promptId)}`,
      signal,
    })
  }

  async poll(promptId: string, options: PollOptions = {}): Promise<ComfyImageRef[]> {
    if (!promptId.trim()) throw new ComfyApiError('A prompt id is required.')
    const interval = Math.max(200, options.intervalMs ?? 1_000)
    const deadline = Date.now() + this.timeout

    while (Date.now() < deadline) {
      try {
        const response = await this.history(promptId, options.signal)
        const entry = readHistoryEntry(response, promptId)
        options.onPoll?.(entry)
        if (entry) {
          const failure = executionError(entry)
          if (failure) throw new ComfyApiError(failure)
          const images = collectImages(entry)
          if (images.length > 0) return images
          if (entry.status?.completed) {
            throw new ComfyApiError('ComfyUI completed the prompt without producing an image.')
          }
        }
      } catch (reason) {
        const error = normalizeError(reason)
        if (!this.reconnect || !error.retriable) throw error
      }
      await wait(Math.min(interval, Math.max(0, deadline - Date.now())), options.signal)
    }
    throw new ComfyApiError('Timed out while waiting for ComfyUI generation.', 408, 'ETIMEDOUT')
  }

  async image(image: ComfyImageRef, signal?: AbortSignal): Promise<Blob> {
    const data = await this.request<Blob>({
      method: 'GET',
      url: 'view',
      params: image,
      responseType: 'blob',
      signal,
    })
    return data instanceof Blob ? data : new Blob([data])
  }
}

export function createComfyClient(settings: ComfySettings): ComfyClient {
  return new ComfyClient(settings)
}

export function getSystemStats(
  settings: ComfySettings,
  signal?: AbortSignal,
): Promise<SystemStatsResponse> {
  return createComfyClient(settings).systemStats(signal)
}

export async function testConnection(settings: ComfySettings): Promise<ConnectionTestResult> {
  const startedAt = performance.now()
  try {
    const stats = await getSystemStats(settings)
    return {
      ok: true,
      status: 'connected',
      message: 'Connected to ComfyUI.',
      latency: Math.round(performance.now() - startedAt),
      stats,
    }
  } catch (reason) {
    const error = normalizeError(reason)
    return {
      ok: false,
      status: 'error',
      message: error.message,
      latency: Math.round(performance.now() - startedAt),
    }
  }
}

export function queuePrompt(
  workflow: Record<string, unknown>,
  settings: ComfySettings,
  signal?: AbortSignal,
): Promise<string> {
  return createComfyClient(settings).queue(workflow, signal)
}

export function pollHistory(
  promptId: string,
  settings: ComfySettings,
  options?: PollOptions,
): Promise<ComfyImageRef[]> {
  return createComfyClient(settings).poll(promptId, options)
}

export function fetchImageBlob(
  image: ComfyImageRef,
  settings: ComfySettings,
  signal?: AbortSignal,
): Promise<Blob> {
  return createComfyClient(settings).image(image, signal)
}
