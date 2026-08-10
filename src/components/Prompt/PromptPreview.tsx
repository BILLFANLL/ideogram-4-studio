import { Braces } from 'lucide-react'
import { usePromptStore } from '../../store/promptStore'
import { PromptPreviewView } from './PromptPreviewView'

export function PromptPreview() {
  const rawPrompt = usePromptStore((state) => state.rawPrompt)
  const structuredPrompt = usePromptStore((state) => state.structuredPrompt)
  const renderedPrompt = usePromptStore((state) => state.renderedPrompt)
  const view = usePromptStore((state) => state.view)
  const setView = usePromptStore((state) => state.setView)
  return (
    <section
      aria-label="Prompt preview"
      className="glass-panel flex min-h-0 w-full flex-col border-l border-white/[0.065]"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-white/[0.065] px-3">
        <Braces className="size-3.5 text-sky-300" />
        <span className="text-xs font-semibold text-zinc-200">Prompt Preview</span>
        <span className="ml-auto text-[9px] text-zinc-600">Live</span>
      </div>
      <PromptPreviewView
        rawPrompt={rawPrompt}
        structuredPrompt={structuredPrompt}
        renderedPrompt={renderedPrompt}
        view={view}
        onViewChange={setView}
      />
    </section>
  )
}
