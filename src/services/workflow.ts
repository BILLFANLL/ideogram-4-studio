import workflowTemplate from '@/assets/ideogram4-workflow.json'
import type { QualityPreset, StructuredPrompt, WorkflowConfig } from '@/types'
import { serializeStructuredPrompt } from './prompt'
import {
  calculateResolution,
  inferResolutionSelection,
  type ResolutionSelection,
} from './resolution'

export interface WorkflowNode {
  inputs: Record<string, unknown>
  class_type: string
  _meta?: { title?: string }
}

export type ComfyWorkflow = Record<string, WorkflowNode>

export const WORKFLOW_NODE_IDS = {
  resolution: '37',
  encoderPrompt: '98:24',
  seed: '98:18',
  quality: '98:156',
  systemPrompt: '134:114',
  userPrompt: '134:115',
} as const

const QUALITY_INDEX: Record<QualityPreset, number> = {
  Quality: 1,
  Default: 2,
  Turbo: 3,
}

function cloneTemplate(): ComfyWorkflow {
  return structuredClone(workflowTemplate) as ComfyWorkflow
}

function getNode(
  workflow: ComfyWorkflow,
  id: (typeof WORKFLOW_NODE_IDS)[keyof typeof WORKFLOW_NODE_IDS],
): WorkflowNode {
  const node = workflow[id]
  if (!node?.inputs || typeof node.class_type !== 'string') {
    throw new Error(`Bundled workflow node ${id} is missing or malformed.`)
  }
  return node
}

function validateConfig(config: WorkflowConfig): void {
  if (!Number.isInteger(config.width) || !Number.isInteger(config.height)) {
    throw new TypeError('Workflow width and height must be integers.')
  }
  if (config.width <= 0 || config.height <= 0) {
    throw new RangeError('Workflow width and height must be greater than zero.')
  }
  if (!Number.isSafeInteger(config.seed) || config.seed < 0) {
    throw new RangeError('Workflow seed must be a non-negative safe integer.')
  }
  if (!(config.quality in QUALITY_INDEX)) {
    throw new RangeError(`Unsupported Ideogram quality preset: ${String(config.quality)}.`)
  }
  const dimensions = calculateResolution(config as ResolutionSelection).effective
  if (dimensions.width !== config.width || dimensions.height !== config.height) {
    throw new RangeError(
      `Canvas ${config.width}×${config.height} does not match ResolutionSelector output ${dimensions.width}×${dimensions.height}.`,
    )
  }
}

/** Legacy migration helper. New workflows persist the API-native selection. */
export function getResolutionSelectorValue(width: number, height: number): string {
  return inferResolutionSelection(width, height).aspect_ratio
}

/** Returns a fresh copy; the imported attachment is never mutated. */
export function getIdeogramWorkflowTemplate(): ComfyWorkflow {
  return cloneTemplate()
}

/**
 * Injects only the documented workflow inputs. Node ids, class types, links and the
 * System Prompt node are retained byte-for-byte from the attachment.
 */
export function buildIdeogramWorkflow(
  prompt: StructuredPrompt,
  config: WorkflowConfig,
): ComfyWorkflow {
  validateConfig(config)
  const workflow = cloneTemplate()
  const serializedPrompt = serializeStructuredPrompt(prompt)

  getNode(workflow, WORKFLOW_NODE_IDS.encoderPrompt).inputs.text = serializedPrompt
  getNode(workflow, WORKFLOW_NODE_IDS.userPrompt).inputs.value = serializedPrompt

  const resolution = getNode(workflow, WORKFLOW_NODE_IDS.resolution).inputs
  resolution.aspect_ratio = config.aspect_ratio
  resolution.megapixels = config.megapixels
  resolution.multiple = config.multiple

  getNode(workflow, WORKFLOW_NODE_IDS.seed).inputs.noise_seed = config.seed

  const quality = getNode(workflow, WORKFLOW_NODE_IDS.quality).inputs
  quality.choice = config.quality
  quality.index = QUALITY_INDEX[config.quality]

  return workflow
}

export const buildWorkflow = buildIdeogramWorkflow
