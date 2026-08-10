import { Cpu } from 'lucide-react'
import type { GenerationRecord, WorkflowConfig } from '@/types'

interface WorkflowStatusProps {
  config: WorkflowConfig | Pick<GenerationRecord, 'width' | 'height' | 'quality' | 'seed'>
  showSeed?: boolean
}

export function WorkflowStatus({ config, showSeed = false }: WorkflowStatusProps) {
  return (
    <span className="flex min-w-0 items-center gap-1.5 truncate text-[10px] text-zinc-600">
      <Cpu size={10} className="shrink-0" />
      {config.width}×{config.height} · {config.quality}
      {showSeed && ` · ${config.seed}`}
    </span>
  )
}
