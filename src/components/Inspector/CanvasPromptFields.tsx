import { useEffect, useRef, useState } from 'react'

import type { CanvasCreativeDirection } from '@/types'

import { InspectorTextArea } from './InspectorFields'
import { InspectorSection } from './InspectorSection'

interface CanvasPromptFieldsProps {
  direction: CanvasCreativeDirection
  onUpdate: (patch: Partial<CanvasCreativeDirection>) => void
}

interface TextDraft {
  prompt: string
  negativePrompt: string
}

const textFrom = (direction: CanvasCreativeDirection): TextDraft => ({
  prompt: direction.prompt,
  negativePrompt: direction.negativePrompt,
})

const sameText = (left: TextDraft, right: TextDraft) =>
  left.prompt === right.prompt && left.negativePrompt === right.negativePrompt

export function CanvasPromptFields({ direction, onUpdate }: CanvasPromptFieldsProps) {
  const [draft, setDraft] = useState(() => textFrom(direction))
  const committed = useRef(textFrom(direction))
  const latest = useRef(draft)

  useEffect(() => {
    latest.current = draft
    if (sameText(draft, committed.current)) return
    const timer = window.setTimeout(() => {
      committed.current = draft
      onUpdate(draft)
    }, 180)
    return () => window.clearTimeout(timer)
  }, [draft, onUpdate])

  useEffect(() => {
    const incoming = textFrom(direction)
    if (sameText(incoming, committed.current)) return
    committed.current = incoming
    latest.current = incoming
    setDraft(incoming)
  }, [direction])

  useEffect(
    () => () => {
      if (!sameText(latest.current, committed.current)) onUpdate(latest.current)
    },
    [onUpdate],
  )

  return (
    <InspectorSection title="Overall Prompt">
      <InspectorTextArea
        label="Creative brief"
        rows={5}
        value={draft.prompt}
        placeholder="A premium campaign image featuring…"
        onChange={(event) => setDraft((current) => ({ ...current, prompt: event.target.value }))}
      />
      <InspectorTextArea
        label="Global exclusions"
        rows={3}
        value={draft.negativePrompt}
        placeholder="watermarks, duplicated subjects…"
        onChange={(event) =>
          setDraft((current) => ({ ...current, negativePrompt: event.target.value }))
        }
      />
      <p className="text-[10px] leading-relaxed text-zinc-600">
        Exclusions are written as an <span className="text-zinc-400">Exclude…</span> instruction;
        this workflow has no independent negative encoder.
      </p>
    </InspectorSection>
  )
}
