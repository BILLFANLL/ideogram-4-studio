import { Focus, Grid3X3, Minus, Plus, Ruler, ScanLine } from 'lucide-react'
import { motion } from 'framer-motion'

interface CanvasControlsProps {
  zoom: number
  grid: boolean
  guides: boolean
  snap: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  onToggleGrid: () => void
  onToggleGuides: () => void
  onToggleSnap: () => void
}

const controlClass = (active = false) =>
  `flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 transition ${active ? 'bg-violet-500/15 text-violet-300' : 'text-zinc-500 hover:bg-white/[.06] hover:text-zinc-200'}`

export function CanvasControls(props: CanvasControlsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-[10px] border p-1 shadow-panel"
    >
      <button
        type="button"
        aria-label="Zoom out"
        className={controlClass()}
        onClick={props.onZoomOut}
      >
        <Minus size={13} />
      </button>
      <span className="w-12 text-center text-[10px] font-medium tabular-nums text-zinc-400">
        {Math.round(props.zoom * 100)}%
      </span>
      <button
        type="button"
        aria-label="Zoom in"
        className={controlClass()}
        onClick={props.onZoomIn}
      >
        <Plus size={13} />
      </button>
      <button
        type="button"
        aria-label="Fit canvas"
        className={controlClass()}
        onClick={props.onFit}
      >
        <Focus size={13} />
      </button>
      <span className="mx-1 h-4 w-px bg-white/[.07]" />
      <button
        type="button"
        aria-label="Toggle grid"
        className={controlClass(props.grid)}
        onClick={props.onToggleGrid}
      >
        <Grid3X3 size={13} />
      </button>
      <button
        type="button"
        aria-label="Toggle guides"
        className={controlClass(props.guides)}
        onClick={props.onToggleGuides}
      >
        <Ruler size={13} />
      </button>
      <button
        type="button"
        aria-label="Toggle snap"
        className={controlClass(props.snap)}
        onClick={props.onToggleSnap}
      >
        <ScanLine size={13} />
      </button>
    </motion.div>
  )
}
