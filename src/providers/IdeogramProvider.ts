import type {
  CanvasDocument,
  ComfyImageRef,
  ComfySettings,
  ImageProvider,
  StructuredPrompt,
  WorkflowConfig,
} from '@/types'
import { pollHistory, queuePrompt } from '@/services/comfy'
import { buildIdeogramWorkflow } from '@/services/workflow'
import { compilePrompt } from '@/utils/PromptCompiler'

export class IdeogramProvider implements ImageProvider {
  readonly id = 'ideogram-4'
  readonly name = 'Ideogram 4'
  readonly isSupported = true

  buildPrompt(canvas: CanvasDocument): StructuredPrompt {
    return compilePrompt(canvas)
  }

  buildWorkflow(prompt: StructuredPrompt, config: WorkflowConfig): Record<string, unknown> {
    return buildIdeogramWorkflow(prompt, config)
  }

  generate(workflow: Record<string, unknown>, settings: ComfySettings): Promise<string> {
    return queuePrompt(workflow, settings)
  }

  poll(promptId: string, settings: ComfySettings): Promise<ComfyImageRef[]> {
    return pollHistory(promptId, settings)
  }
}

export default IdeogramProvider
