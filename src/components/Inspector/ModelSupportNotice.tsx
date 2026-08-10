import { Braces, PanelsTopLeft } from 'lucide-react'

import { getComponentCapability } from '@/services/componentCapabilities'
import type { ElementType } from '@/types'

import { cn } from '../ui'

const appearances = {
  structured: {
    icon: Braces,
    className: 'border-emerald-400/15 bg-emerald-400/[0.055] text-emerald-300',
  },
  canvas: {
    icon: PanelsTopLeft,
    className: 'border-zinc-400/10 bg-white/[0.035] text-zinc-400',
  },
} as const

export function ModelSupportNotice({ type }: { type: ElementType }) {
  const capability = getComponentCapability(type)
  const appearance = appearances[capability.level]
  const Icon = appearance.icon

  return (
    <div className={cn('m-3 mb-0 rounded-xl border p-2.5', appearance.className)}>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em]">
        <Icon aria-hidden className="size-3.5" />
        {capability.level === 'structured' ? `${capability.label} model input` : capability.label}
      </div>
      <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-500">{capability.description}</p>
    </div>
  )
}
