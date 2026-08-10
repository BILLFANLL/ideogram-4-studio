import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { IdeogramProvider } from '@/providers'
import { fetchImageBlob } from '@/services/comfy'
import {
  calculateResolution,
  inferResolutionSelection,
  normalizeResolutionSelection,
  type ResolutionSelection,
} from '@/services/resolution'
import { WORKFLOW_NODE_IDS } from '@/services/workflow'
import {
  IDEOGRAM4_SYSTEM_PROMPT,
  buildPromptArtifacts,
  renderIdeogramSystemPrompt,
  serializeStructuredPrompt,
} from '@/services/prompt'
import {
  useCanvasStore,
  useHistoryStore,
  usePromptStore,
  useSettingsStore,
  useWorkflowStore,
} from '@/store'
import type { GenerationRecord, StructuredPrompt, WorkflowConfig } from '@/types'
import { hasModelInput } from '@/utils/PromptCompiler'

const provider = new IdeogramProvider()

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the generated image.'))
    reader.readAsDataURL(blob)
  })
}

function parseStoredPrompt(record: GenerationRecord): StructuredPrompt {
  try {
    const parsed: unknown = JSON.parse(record.prompt)
    if (!parsed || typeof parsed !== 'object') throw new TypeError()
    // Re-serialize so legacy history is upgraded and unknown/out-of-order fields
    // cannot leak back into the model input during regeneration.
    return JSON.parse(serializeStructuredPrompt(parsed as StructuredPrompt)) as StructuredPrompt
  } catch {
    throw new Error('The stored prompt is invalid.')
  }
}

function resolutionFromRecord(record: GenerationRecord): ResolutionSelection {
  if (record.format) return normalizeResolutionSelection(record.format)
  const node = record.workflow[WORKFLOW_NODE_IDS.resolution]
  if (node && typeof node === 'object' && 'inputs' in node) {
    return normalizeResolutionSelection((node as { inputs: unknown }).inputs)
  }
  return inferResolutionSelection(record.width, record.height)
}

export function useGeneration() {
  const mutation = useMutation({
    mutationKey: ['ideogram-generate'],
    mutationFn: async (source?: GenerationRecord) => {
      const canvas = structuredClone(useCanvasStore.getState().document)
      const workflowState = useWorkflowStore.getState()
      const settings = useSettingsStore.getState().settings
      if (!source && !hasModelInput(canvas)) {
        throw new Error('Add an overall prompt or at least one model-supported layer.')
      }

      workflowState.beginGeneration()
      const seed = source ? workflowState.randomizeSeed() : workflowState.config.seed
      const format = source
        ? resolutionFromRecord(source)
        : normalizeResolutionSelection(canvas.format)
      const dimensions = calculateResolution(format).effective
      if (!source && (dimensions.width !== canvas.width || dimensions.height !== canvas.height)) {
        throw new Error('Canvas format is inconsistent. Reapply the canvas resolution.')
      }
      const config: WorkflowConfig = {
        ...workflowState.config,
        ...format,
        width: dimensions.width,
        height: dimensions.height,
        quality: source?.quality ?? workflowState.config.quality,
        seed,
      }
      const structuredPrompt = source ? parseStoredPrompt(source) : provider.buildPrompt(canvas)
      const serialized = serializeStructuredPrompt(structuredPrompt)
      const artifacts = source
        ? {
            rawPrompt: structuredPrompt.high_level_description,
            renderedPrompt: renderIdeogramSystemPrompt(serialized, config.width, config.height),
          }
        : buildPromptArtifacts(canvas)

      usePromptStore.getState().setSystemTemplate(IDEOGRAM4_SYSTEM_PROMPT)
      usePromptStore.getState().setCompiledPrompt({
        rawPrompt: artifacts.rawPrompt,
        structuredPrompt,
        renderedPrompt: artifacts.renderedPrompt,
      })

      workflowState.setProgress({ phase: 'compiling', progress: 10, message: 'Building workflow…' })
      const workflow = provider.buildWorkflow(structuredPrompt, config)
      workflowState.setWorkflow(workflow)
      const promptId = await provider.generate(workflow, settings)
      workflowState.markQueued(promptId)
      workflowState.setProgress({
        phase: 'generating',
        progress: 38,
        message: 'Rendering in ComfyUI…',
      })
      const images = await provider.poll(promptId, settings)
      const imageRef = images[0]
      if (!imageRef) throw new Error('ComfyUI completed without an image.')

      workflowState.setProgress({ phase: 'loading', progress: 92, message: 'Loading image…' })
      const imageUrl = await blobToDataUrl(await fetchImageBlob(imageRef, settings))
      const record: GenerationRecord = {
        id: crypto.randomUUID(),
        promptId,
        imageUrl,
        imageRef,
        prompt: serialized,
        workflow,
        seed,
        quality: config.quality,
        width: config.width,
        height: config.height,
        format,
        createdAt: new Date().toISOString(),
      }
      useHistoryStore.getState().addRecord(record)
      workflowState.completeGeneration()
      toast.success('Image generated', {
        description: `${config.width} × ${config.height} · Seed ${seed}`,
      })
      return record
    },
    onError: (reason) => {
      const message = reason instanceof Error ? reason.message : 'Generation failed.'
      useWorkflowStore.getState().failGeneration(message)
      toast.error('Generation failed', { description: message })
    },
  })

  return {
    generate: (source?: GenerationRecord) => mutation.mutate(source),
    generateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
  }
}
