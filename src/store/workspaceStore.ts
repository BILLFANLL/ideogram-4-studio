import type { WorkspaceFile } from '@/types'
import { parseWorkspace as decodeWorkspace } from '@/services/history'

import { useCanvasStore } from './canvasStore'
import { useHistoryStore } from './historyStore'
import { useWorkflowStore } from './workflowStore'

export const createWorkspaceSnapshot = (): WorkspaceFile => {
  const canvas = structuredClone(useCanvasStore.getState().document)
  const workflow = structuredClone(useWorkflowStore.getState().config)
  const history = structuredClone(useHistoryStore.getState().records)

  return {
    schemaVersion: 2,
    canvas,
    workflow,
    history,
    exportedAt: new Date().toISOString(),
  }
}

export const serializeWorkspace = (indent = 2) =>
  JSON.stringify(createWorkspaceSnapshot(), null, indent)

export const parseWorkspace = decodeWorkspace

export const replaceWorkspace = (workspace: WorkspaceFile) => {
  useCanvasStore.getState().replaceDocument(workspace.canvas)
  useWorkflowStore.getState().replaceConfig(workspace.workflow)
  useHistoryStore.getState().replaceRecords(workspace.history)
}

export const importWorkspaceJson = (source: string) => {
  const workspace = parseWorkspace(source)
  replaceWorkspace(workspace)
  return workspace
}
