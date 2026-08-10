import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, FileJson, FileText, WandSparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { serializeStructuredPrompt } from '@/services/prompt'
import type { PromptView, StructuredPrompt } from '../../types'
import {
  Button,
  ScrollArea,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  cn,
  copyText,
} from '../ui'

interface PromptPreviewViewProps {
  rawPrompt: string
  structuredPrompt: StructuredPrompt
  renderedPrompt: string
  view: PromptView
  onViewChange: (view: PromptView) => void
}

export function PromptPreviewView({
  rawPrompt,
  structuredPrompt,
  renderedPrompt,
  view,
  onViewChange,
}: PromptPreviewViewProps) {
  const [copied, setCopied] = useState(false)
  const jsonPrompt = useMemo(
    () => serializeStructuredPrompt(structuredPrompt, true),
    [structuredPrompt],
  )
  const currentText = view === 'raw' ? rawPrompt : view === 'json' ? jsonPrompt : renderedPrompt

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copyPrompt = async () => {
    if (!currentText) return
    try {
      await copyText(currentText)
      setCopied(true)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not copy prompt.')
    }
  }

  return (
    <Tabs
      value={view}
      onValueChange={(value) => onViewChange(value as PromptView)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex items-center justify-between border-b border-white/[0.065] px-3 py-2">
        <TabsList aria-label="Prompt preview format">
          <TabsTrigger value="raw">
            <FileText className="size-3" /> Raw
          </TabsTrigger>
          <TabsTrigger value="json">
            <FileJson className="size-3" /> JSON
          </TabsTrigger>
          <TabsTrigger value="rendered">
            <WandSparkles className="size-3" /> Rendered
          </TabsTrigger>
        </TabsList>
        <Tooltip content="Copy prompt">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Copy displayed prompt"
            disabled={!currentText}
            onClick={copyPrompt}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={copied ? 'done' : 'copy'}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
              >
                {copied ? (
                  <Check className="size-3.5 text-emerald-300" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </motion.span>
            </AnimatePresence>
          </Button>
        </Tooltip>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        {(['raw', 'json', 'rendered'] as PromptView[]).map((format) => (
          <TabsContent key={format} value={format} className="h-full p-3">
            {currentText ? (
              <motion.pre
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'min-h-32 whitespace-pre-wrap break-words rounded-xl border border-white/[0.07] bg-black/20 p-3 font-mono text-[11px] leading-relaxed text-zinc-400',
                  format === 'rendered' && 'font-sans text-xs leading-6 text-zinc-300',
                  format === 'json' && 'text-sky-200/80',
                )}
              >
                {currentText}
              </motion.pre>
            ) : (
              <div className="grid min-h-40 place-items-center rounded-xl border border-dashed border-white/[0.08] px-5 text-center">
                <div>
                  <WandSparkles className="mx-auto mb-2 size-5 text-zinc-700" />
                  <p className="text-xs text-zinc-500">
                    Your structured prompt will appear here as you design.
                  </p>
                </div>
              </div>
            )}
          </TabsContent>
        ))}
      </ScrollArea>
    </Tabs>
  )
}
