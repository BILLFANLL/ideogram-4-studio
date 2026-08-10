import { useCallback } from 'react'
import { toast } from 'sonner'
import {
  createWorkspaceSnapshot,
  parseWorkspace,
  replaceWorkspace,
  serializeWorkspace,
} from '@/store'
import { downloadJson, pickJsonFile } from '@/utils/files'

const MANUAL_WORKSPACE_KEY = 'ideogram4-studio:manual-workspace:v1'

export function useWorkspaceActions() {
  const save = useCallback(() => {
    localStorage.setItem(MANUAL_WORKSPACE_KEY, serializeWorkspace())
    toast.success('Workspace saved', { description: 'A restore point is stored in this browser.' })
  }, [])

  const open = useCallback(() => {
    const serialized = localStorage.getItem(MANUAL_WORKSPACE_KEY)
    if (!serialized) {
      toast.info('No saved restore point', {
        description: 'Use Import to open a workspace JSON file.',
      })
      return
    }
    try {
      replaceWorkspace(parseWorkspace(serialized))
      toast.success('Workspace restored')
    } catch (error) {
      toast.error('Could not open workspace', {
        description: error instanceof Error ? error.message : 'Invalid workspace.',
      })
    }
  }, [])

  const importJson = useCallback(async () => {
    try {
      const value = await pickJsonFile()
      replaceWorkspace(parseWorkspace(JSON.stringify(value)))
      toast.success('Workspace imported')
    } catch (error) {
      toast.error('Import failed', {
        description: error instanceof Error ? error.message : 'Invalid workspace.',
      })
    }
  }, [])

  const exportJson = useCallback(() => {
    const workspace = createWorkspaceSnapshot()
    downloadJson(
      `${workspace.canvas.name.replace(/\s+/g, '-').toLowerCase()}.ideogram.json`,
      workspace,
    )
    toast.success('Workspace exported')
  }, [])

  return { save, open, importJson, exportJson }
}
