import {
  Box,
  Frame,
  Image as ImageIcon,
  Layers3,
  Shapes,
  Sparkles,
  Sticker,
  Type,
} from 'lucide-react'

import type { CanvasElement } from '@/types'
import { typographyPreviewStyle } from '@/utils/typographyPreview'

const typeIcons = {
  'image-region': ImageIcon,
  'text-region': Type,
  background: Layers3,
  logo: Sparkles,
  sticker: Sticker,
  shape: Shapes,
  group: Box,
  frame: Frame,
} as const

export function ElementVisual({ element }: { element: CanvasElement }) {
  const Icon = typeIcons[element.type]
  const textCarrier =
    element.type === 'text-region' || element.type === 'logo' || element.type === 'sticker'
  const textStyle = textCarrier ? typographyPreviewStyle(element.style) : undefined

  if (element.type === 'text-region') {
    return (
      <div
        className="flex h-full w-full items-center overflow-hidden px-2"
        style={{ textAlign: element.style.textAlign }}
      >
        <span className="w-full whitespace-pre-wrap leading-[1.05]" style={textStyle}>
          {element.text || 'Your text'}
        </span>
      </div>
    )
  }

  if (element.type === 'shape') {
    return (
      <div
        className="h-full w-full"
        style={{
          background: element.style.fill,
          border: `${Math.max(1, element.style.strokeWidth)}px solid ${element.style.stroke}`,
          borderRadius: element.style.borderRadius,
        }}
      />
    )
  }

  if (element.type === 'image-region') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[inherit] bg-[radial-gradient(circle_at_70%_15%,#8e75ff55,transparent_35%),linear-gradient(145deg,#24242e,#111218)]">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/50">
          <ImageIcon size={24} strokeWidth={1.4} />
          <span className="max-w-[80%] truncate text-[10px] font-medium uppercase tracking-[0.12em]">
            {element.name}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-400/60 to-transparent" />
      </div>
    )
  }

  if (element.type === 'background') {
    return (
      <div
        className="h-full w-full"
        style={{ background: element.style.fill || 'linear-gradient(145deg,#1b1c23,#101116)' }}
      />
    )
  }

  const text = element.text || element.name
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-[inherit] border border-white/10 bg-white/[0.045] text-white/55">
      <Icon size={24} strokeWidth={1.4} />
      <span
        className={
          textCarrier
            ? 'max-h-[70%] w-full max-w-[85%] overflow-hidden whitespace-pre-wrap leading-[1.05]'
            : 'max-w-[85%] truncate text-[9px] font-semibold uppercase tracking-[0.14em]'
        }
        style={textStyle}
      >
        {text}
      </span>
    </div>
  )
}
