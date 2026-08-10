import type { LucideIcon } from 'lucide-react'
import { Box, Frame, Image, Palette, Shapes, Sparkles, Sticker, Type } from 'lucide-react'

import type { ElementType, IdeogramComponentType } from '@/types'

export interface ElementDefinition {
  type: IdeogramComponentType
  label: string
  icon: LucideIcon
  accent: string
}

/** Only components that map to Ideogram's obj, text, or background schema. */
export const ELEMENT_DEFINITIONS: ElementDefinition[] = [
  { type: 'image-region', label: 'Image Region', icon: Image, accent: 'text-sky-300' },
  { type: 'text-region', label: 'Text Region', icon: Type, accent: 'text-violet-300' },
  { type: 'background', label: 'Background', icon: Palette, accent: 'text-emerald-300' },
  { type: 'logo', label: 'Logo', icon: Sparkles, accent: 'text-amber-300' },
  { type: 'sticker', label: 'Sticker', icon: Sticker, accent: 'text-pink-300' },
  { type: 'shape', label: 'Shape', icon: Shapes, accent: 'text-orange-300' },
  { type: 'frame', label: 'Frame', icon: Frame, accent: 'text-fuchsia-300' },
]

const GROUP_DEFINITION = {
  type: 'group',
  label: 'Group',
  icon: Box,
  accent: 'text-indigo-300',
} as const

export function getElementDefinition(type: ElementType) {
  if (type === 'group') return GROUP_DEFINITION
  return (
    ELEMENT_DEFINITIONS.find((definition) => definition.type === type) ?? ELEMENT_DEFINITIONS[0]
  )
}
