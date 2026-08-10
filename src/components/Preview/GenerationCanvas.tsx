import { motion } from 'framer-motion'
import { ImageIcon, Maximize2, Minus, Plus } from 'lucide-react'
import type { GenerationRecord } from '../../types'
import { Button, Slider, Tooltip } from '../ui'

interface GenerationCanvasProps {
  record?: GenerationRecord
  zoom: number
  onZoomChange: (value: number) => void
  onExpand: () => void
}

export function GenerationCanvas({ record, zoom, onZoomChange, onExpand }: GenerationCanvasProps) {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-black/30">
      <div className="absolute inset-x-3 top-3 z-10 flex items-center justify-end gap-1">
        {record && (
          <>
            <Tooltip content="Zoom out">
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label="Zoom out"
                onClick={() => onZoomChange(Math.max(25, zoom - 25))}
              >
                <Minus className="size-3.5" />
              </Button>
            </Tooltip>
            <div className="flex h-7 w-24 items-center gap-2 rounded-md border border-white/10 bg-zinc-950/85 px-2 backdrop-blur-xl">
              <Slider
                min={25}
                max={300}
                value={zoom}
                aria-label="Preview zoom"
                onValueChange={onZoomChange}
              />
              <span className="w-8 text-right text-[9px] tabular-nums text-zinc-400">{zoom}%</span>
            </div>
            <Tooltip content="Zoom in">
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label="Zoom in"
                onClick={() => onZoomChange(Math.min(300, zoom + 25))}
              >
                <Plus className="size-3.5" />
              </Button>
            </Tooltip>
            <Tooltip content="Expand preview">
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label="Expand preview"
                onClick={onExpand}
              >
                <Maximize2 className="size-3.5" />
              </Button>
            </Tooltip>
          </>
        )}
      </div>
      {record ? (
        <div className="flex size-full items-center justify-center overflow-auto p-8 pt-12">
          <motion.img
            key={record.id}
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: zoom / 100 }}
            transition={{
              opacity: { duration: 0.25 },
              scale: { type: 'spring', stiffness: 320, damping: 32 },
            }}
            src={record.imageUrl}
            alt={`Generated image from ${new Date(record.createdAt).toLocaleString()}`}
            className="max-h-full max-w-full rounded-lg object-contain shadow-[0_24px_80px_rgba(0,0,0,.55)]"
          />
        </div>
      ) : (
        <div className="grid size-full min-h-72 place-items-center p-8 text-center">
          <div>
            <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
              <ImageIcon className="size-6 text-zinc-700" />
            </div>
            <p className="text-sm font-medium text-zinc-400">Nothing generated yet</p>
            <p className="mt-1 max-w-48 text-xs leading-relaxed text-zinc-600">
              Your latest ComfyUI result will appear here.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
