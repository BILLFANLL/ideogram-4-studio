import { Check, Copy, Download, History, RefreshCw, Workflow } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { GenerationRecord } from '../../types'
import { WorkflowStatus } from '../Workflow'
import { Button, Dialog, DialogContent, DialogTitle, Tooltip, copyText } from '../ui'
import { GenerationCanvas } from './GenerationCanvas'
import { HistoryStrip } from './HistoryStrip'

interface PreviewPanelViewProps {
  records: GenerationRecord[]
  latest?: GenerationRecord
  generating?: boolean
  onRegenerate?: (record: GenerationRecord) => void | Promise<void>
}

type CopiedTarget = 'prompt' | 'workflow' | null

export function PreviewPanelView({
  records,
  latest,
  generating = false,
  onRegenerate,
}: PreviewPanelViewProps) {
  const [activeId, setActiveId] = useState(latest?.id)
  const [zoom, setZoom] = useState(100)
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState<CopiedTarget>(null)
  const active = useMemo(
    () => records.find((record) => record.id === activeId) ?? latest,
    [activeId, latest, records],
  )

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async (target: Exclude<CopiedTarget, null>) => {
    if (!active) return
    try {
      await copyText(target === 'prompt' ? active.prompt : JSON.stringify(active.workflow, null, 2))
      setCopied(target)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not copy generation data.')
    }
  }

  const download = () => {
    if (!active) return
    const link = document.createElement('a')
    link.href = active.imageUrl
    link.download = `ideogram-${active.seed}-${active.id}.png`
    link.rel = 'noopener'
    link.click()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/[0.065] px-3">
        <div className="flex min-w-0 items-center gap-2">
          <History className="size-3.5 text-zinc-600" />
          <span className="text-xs font-medium text-zinc-300">Preview</span>
          {active && <WorkflowStatus config={active} />}
        </div>
        <div className="flex items-center gap-0.5">
          <Tooltip content={copied === 'prompt' ? 'Copied' : 'Copy prompt'}>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!active}
              aria-label="Copy generation prompt"
              onClick={() => copy('prompt')}
            >
              {copied === 'prompt' ? (
                <Check className="size-3.5 text-emerald-300" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </Button>
          </Tooltip>
          <Tooltip content={copied === 'workflow' ? 'Copied' : 'Copy workflow'}>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!active}
              aria-label="Copy generation workflow"
              onClick={() => copy('workflow')}
            >
              {copied === 'workflow' ? (
                <Check className="size-3.5 text-emerald-300" />
              ) : (
                <Workflow className="size-3.5" />
              )}
            </Button>
          </Tooltip>
          <Tooltip content="Download">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!active}
              aria-label="Download generated image"
              onClick={download}
            >
              <Download className="size-3.5" />
            </Button>
          </Tooltip>
          <Tooltip content="Regenerate">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!active || generating || !onRegenerate}
              aria-label="Regenerate image"
              onClick={() => active && onRegenerate?.(active)}
            >
              <RefreshCw className={`size-3.5 ${generating ? 'animate-spin' : ''}`} />
            </Button>
          </Tooltip>
        </div>
      </div>
      <GenerationCanvas
        record={active}
        zoom={zoom}
        onZoomChange={setZoom}
        onExpand={() => setExpanded(true)}
      />
      <HistoryStrip
        records={records}
        activeId={active?.id}
        onSelect={(record) => {
          setActiveId(record.id)
          setZoom(100)
        }}
      />
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="flex h-[88vh] max-w-[92vw] flex-col p-3">
          <DialogTitle className="px-1 pb-2">Generated image · seed {active?.seed}</DialogTitle>
          {active && (
            <div className="min-h-0 flex-1 overflow-auto rounded-xl bg-black/40 p-5">
              <img
                src={active.imageUrl}
                alt="Expanded generated result"
                className="mx-auto max-h-full max-w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
