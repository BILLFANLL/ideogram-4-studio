import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { cn } from '../ui'

interface InspectorSectionProps {
  title: string
  children: ReactNode
  defaultOpen?: boolean
}

export function InspectorSection({ title, children, defaultOpen = true }: InspectorSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="border-b border-white/[0.065] px-3 py-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between rounded-md py-0.5 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 outline-none transition hover:text-zinc-300 focus-visible:ring-2 focus-visible:ring-violet-400/60"
      >
        {title}
        <ChevronDown
          aria-hidden
          className={cn('size-3.5 transition-transform', !open && '-rotate-90')}
        />
      </button>
      {open && <div className="mt-3 space-y-3">{children}</div>}
    </section>
  )
}
