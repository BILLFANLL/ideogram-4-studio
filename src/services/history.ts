import { createCanvasDocument, type NewCanvasDocument } from '@/store/canvasStore'
import type { GenerationRecord, WorkspaceFile } from '@/types'

type WorkspaceWireFile = Omit<WorkspaceFile, 'schemaVersion'> & { schemaVersion: 1 | 2 }

export const HISTORY_STORAGE_KEY = 'ideogram4-studio:history:v1'

function localStorageOrUndefined(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function isGenerationRecord(value: unknown): value is GenerationRecord {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.promptId === 'string' &&
    typeof value.imageUrl === 'string' &&
    typeof value.prompt === 'string' &&
    isRecord(value.workflow) &&
    Number.isSafeInteger(value.seed) &&
    (value.quality === 'Quality' || value.quality === 'Default' || value.quality === 'Turbo') &&
    typeof value.width === 'number' &&
    value.width > 0 &&
    typeof value.height === 'number' &&
    value.height > 0 &&
    typeof value.createdAt === 'string'
  )
}

function clampLimit(limit: number): number {
  return Number.isFinite(limit) ? Math.min(500, Math.max(1, Math.round(limit))) : 50
}

export function loadHistory(
  limit = 50,
  storage: Storage | undefined = localStorageOrUndefined(),
): GenerationRecord[] {
  if (!storage) return []
  try {
    const serialized = storage.getItem(HISTORY_STORAGE_KEY)
    if (!serialized) return []
    const parsed: unknown = JSON.parse(serialized)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isGenerationRecord).slice(0, clampLimit(limit))
  } catch {
    return []
  }
}

export function saveHistory(
  records: GenerationRecord[],
  limit = 50,
  storage: Storage | undefined = localStorageOrUndefined(),
): GenerationRecord[] {
  const safeRecords = records.filter(isGenerationRecord).slice(0, clampLimit(limit))
  storage?.setItem(HISTORY_STORAGE_KEY, JSON.stringify(safeRecords))
  return safeRecords
}

export function addHistoryRecord(
  record: GenerationRecord,
  limit = 50,
  storage: Storage | undefined = localStorageOrUndefined(),
): GenerationRecord[] {
  if (!isGenerationRecord(record)) throw new TypeError('Generation history record is invalid.')
  const previous = loadHistory(limit, storage).filter((item) => item.id !== record.id)
  return saveHistory([record, ...previous], limit, storage)
}

export function removeHistoryRecord(
  id: string,
  limit = 50,
  storage: Storage | undefined = localStorageOrUndefined(),
): GenerationRecord[] {
  return saveHistory(
    loadHistory(limit, storage).filter((record) => record.id !== id),
    limit,
    storage,
  )
}

export function clearHistory(storage: Storage | undefined = localStorageOrUndefined()): void {
  storage?.removeItem(HISTORY_STORAGE_KEY)
}

function isWorkspaceFile(value: unknown): value is WorkspaceWireFile {
  if (
    !isRecord(value) ||
    (value.schemaVersion !== 1 && value.schemaVersion !== 2) ||
    typeof value.exportedAt !== 'string'
  )
    return false
  if (!isRecord(value.canvas) || !isRecord(value.workflow) || !Array.isArray(value.history))
    return false
  const canvas = value.canvas
  return (
    typeof canvas.id === 'string' &&
    typeof canvas.name === 'string' &&
    typeof canvas.width === 'number' &&
    canvas.width > 0 &&
    typeof canvas.height === 'number' &&
    canvas.height > 0 &&
    Array.isArray(canvas.elements) &&
    value.history.every(isGenerationRecord)
  )
}

export function serializeWorkspace(workspace: WorkspaceFile, pretty = true): string {
  if (!isWorkspaceFile(workspace)) throw new TypeError('Workspace data is invalid.')
  return JSON.stringify(workspace, null, pretty ? 2 : undefined)
}

export function parseWorkspace(serialized: string): WorkspaceFile {
  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch {
    throw new TypeError('The selected file is not valid JSON.')
  }
  if (!isWorkspaceFile(parsed)) {
    throw new TypeError('The selected file is not an Ideogram 4 Studio workspace.')
  }
  return {
    ...parsed,
    schemaVersion: 2,
    canvas: createCanvasDocument(parsed.canvas as NewCanvasDocument),
  }
}

export async function readWorkspaceFile(file: File): Promise<WorkspaceFile> {
  return parseWorkspace(await file.text())
}

export function downloadWorkspace(workspace: WorkspaceFile, filename?: string): void {
  if (typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new Error('Workspace download is only available in a browser.')
  }
  const safeName = (filename ?? workspace.canvas.name ?? 'workspace')
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  const objectUrl = URL.createObjectURL(
    new Blob([serializeWorkspace(workspace)], { type: 'application/json' }),
  )
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = `${safeName || 'workspace'}.ideogram.json`
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0)
}
