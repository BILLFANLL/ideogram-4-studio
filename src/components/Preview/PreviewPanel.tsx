import type { GenerationRecord } from '../../types'
import { useHistoryStore } from '../../store/historyStore'
import { useWorkflowStore } from '../../store/workflowStore'
import { PreviewPanelView } from './PreviewPanelView'

interface PreviewPanelProps {
  onRegenerate?: (record: GenerationRecord) => void | Promise<void>
}

export function PreviewPanel({ onRegenerate }: PreviewPanelProps) {
  const records = useHistoryStore((state) => state.records)
  const latest = useHistoryStore((state) => state.latest)
  const generating = useWorkflowStore((state) => state.isGenerating)
  return (
    <PreviewPanelView
      records={records}
      latest={latest ?? undefined}
      generating={generating}
      onRegenerate={onRegenerate}
    />
  )
}
