import { CheckCircle2, CircleDot, Cpu, MousePointer2 } from 'lucide-react'
import type { GenerationProgress } from '@/types'

interface BottomStatusBarProps {
  width: number
  height: number
  zoom: number
  selectionCount: number
  elementCount: number
  progress: GenerationProgress
  provider: string
}

export function BottomStatusBar(props: BottomStatusBarProps) {
  return (
    <footer className="glass-panel z-50 flex h-7 shrink-0 items-center border-t px-3 text-[10px] text-zinc-600">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <MousePointer2 size={11} />{' '}
          {props.selectionCount ? `${props.selectionCount} selected` : 'Ready'}
        </span>
        <span>{props.elementCount} layers</span>
        <span>
          {props.width} × {props.height}
        </span>
        <span>{Math.round(props.zoom * 100)}%</span>
      </div>
      <div className="mx-auto flex items-center gap-2">
        {props.progress.phase === 'complete' ? (
          <CheckCircle2 size={11} className="text-emerald-400" />
        ) : (
          <CircleDot
            size={11}
            className={props.progress.phase === 'idle' ? '' : 'animate-pulse text-violet-400'}
          />
        )}
        <span>{props.progress.message}</span>
        {props.progress.progress > 0 && props.progress.progress < 100 && (
          <div className="h-1 w-20 overflow-hidden rounded-full bg-white/[.06]">
            <div
              className="h-full rounded-full bg-violet-500 transition-all"
              style={{ width: `${props.progress.progress}%` }}
            />
          </div>
        )}
      </div>
      <span className="flex items-center gap-1.5">
        <Cpu size={11} /> {props.provider}
      </span>
    </footer>
  )
}
