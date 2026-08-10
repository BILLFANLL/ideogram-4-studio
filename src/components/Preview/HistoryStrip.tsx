import type { GenerationRecord } from '../../types'
import { ScrollArea, cn } from '../ui'

interface HistoryStripProps {
  records: GenerationRecord[]
  activeId?: string
  onSelect: (record: GenerationRecord) => void
}

export function HistoryStrip({ records, activeId, onSelect }: HistoryStripProps) {
  if (!records.length) return null
  return (
    <div className="border-t border-white/[0.065] p-2.5">
      <div className="mb-2 flex items-center justify-between px-0.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-zinc-600">
          History
        </span>
        <span className="text-[10px] text-zinc-700">{records.length} images</span>
      </div>
      <ScrollArea className="w-full">
        <div className="flex gap-2 pb-1" role="list" aria-label="Generation history">
          {records.map((record) => (
            <button
              key={record.id}
              type="button"
              role="listitem"
              onClick={() => onSelect(record)}
              aria-label={`View generation from ${new Date(record.createdAt).toLocaleString()}`}
              className={cn(
                'relative size-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/30 outline-none transition hover:-translate-y-0.5 hover:border-white/25 focus-visible:ring-2 focus-visible:ring-violet-400/70',
                activeId === record.id && 'border-violet-400 ring-2 ring-violet-400/20',
              )}
            >
              <img src={record.imageUrl} alt="" className="size-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-black/70 py-0.5 text-center text-[8px] text-zinc-400">
                {record.seed}
              </span>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
