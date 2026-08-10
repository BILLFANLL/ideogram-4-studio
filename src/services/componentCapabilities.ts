import type { ElementType } from '@/types'

export type ModelSupportLevel = 'structured' | 'canvas'

export interface ComponentCapability {
  level: ModelSupportLevel
  label: string
  description: string
}

const STRUCTURED = 'Native Ideogram JSON field with canvas position.'

export const COMPONENT_CAPABILITIES: Record<ElementType, ComponentCapability> = {
  'image-region': {
    level: 'structured',
    label: 'Structured',
    description: `${STRUCTURED} Add a written Prompt describing the subject.`,
  },
  'text-region': {
    level: 'structured',
    label: 'Structured',
    description: 'Native text element with verbatim copy, typography description and bbox.',
  },
  background: {
    level: 'structured',
    label: 'Structured',
    description:
      'Native background field for the scene shell, ground, atmosphere and ambient light.',
  },
  logo: {
    level: 'structured',
    label: 'Structured',
    description:
      'Compiled as a positioned visual object; visible wordmark copy is also emitted as text.',
  },
  sticker: {
    level: 'structured',
    label: 'Structured',
    description:
      'Compiled as a positioned visual object; visible sticker copy is also emitted as text.',
  },
  shape: {
    level: 'structured',
    label: 'Structured',
    description: 'Compiled as a positioned graphic object with its visual description and colors.',
  },
  frame: {
    level: 'structured',
    label: 'Structured',
    description: 'Compiled as a visible decorative frame object, not as a clipping container.',
  },
  group: {
    level: 'canvas',
    label: 'Editor only',
    description: 'Created only by Group/Ungroup commands and never sent to the model.',
  },
}

export function getComponentCapability(type: ElementType): ComponentCapability {
  return COMPONENT_CAPABILITIES[type]
}
