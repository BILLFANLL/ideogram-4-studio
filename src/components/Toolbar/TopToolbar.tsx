import {
  ChevronDown,
  Cloud,
  Download,
  FilePlus2,
  FolderOpen,
  Grid3X3,
  PanelRight,
  Play,
  Redo2,
  ScanLine,
  Save,
  Settings2,
  Sparkles,
  Undo2,
  Upload,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type { GenerationProgress, QualityPreset } from '@/types'
import { ToolbarButton } from './ToolbarButton'

interface TopToolbarProps {
  name: string
  width: number
  height: number
  aspectRatio: string
  quality: QualityPreset
  canUndo: boolean
  canRedo: boolean
  showGrid: boolean
  showInspector: boolean
  progress: GenerationProgress
  connectionOnline: boolean
  onUndo: () => void
  onRedo: () => void
  onSave: () => void
  onNewCanvas: () => void
  onOpen: () => void
  onImport: () => void
  onExport: () => void
  onToggleGrid: () => void
  onToggleInspector: () => void
  onQualityChange: (quality: QualityPreset) => void
  onCanvasResolution: () => void
  onSettings: () => void
  onGenerate: () => void
}

export function TopToolbar(props: TopToolbarProps) {
  const busy = !['idle', 'complete', 'error'].includes(props.progress.phase)

  return (
    <header className="glass-panel relative z-50 flex h-[52px] shrink-0 items-center border-b px-2.5 shadow-[0_1px_16px_rgba(0,0,0,.2)]">
      <div className="flex w-[236px] shrink-0 items-center gap-2 px-1">
        <div className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-[#9b83ff] via-[#7559e8] to-[#4331a4] shadow-[0_5px_18px_rgba(111,79,234,.38)]">
          <Sparkles size={14} className="text-white" />
          <span className="absolute inset-x-1 top-0 h-px bg-white/50" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold tracking-[-.01em] text-zinc-100">
            Ideogram 4 Studio
          </div>
          <div className="truncate text-[9px] font-medium uppercase tracking-[.12em] text-zinc-600">
            {props.name}
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-0.5">
        <ToolbarButton
          icon={<FilePlus2 size={15} />}
          label="New"
          disabled={busy}
          onClick={props.onNewCanvas}
        />
        <ToolbarButton
          icon={<FolderOpen size={15} />}
          label="Open"
          shortcut="⌘O"
          onClick={props.onOpen}
        />
        <ToolbarButton
          icon={<Save size={15} />}
          label="Save"
          shortcut="⌘S"
          onClick={props.onSave}
        />
        <ToolbarButton icon={<Upload size={15} />} label="Import" onClick={props.onImport} />
        <ToolbarButton icon={<Download size={15} />} label="Export" onClick={props.onExport} />
        <span className="mx-1.5 h-5 w-px bg-white/[.07]" />
        <ToolbarButton
          icon={<Undo2 size={15} />}
          label="Undo"
          shortcut="⌘Z"
          disabled={!props.canUndo}
          onClick={props.onUndo}
        />
        <ToolbarButton
          icon={<Redo2 size={15} />}
          label="Redo"
          shortcut="⇧⌘Z"
          disabled={!props.canRedo}
          onClick={props.onRedo}
        />
        <span className="mx-1.5 h-5 w-px bg-white/[.07]" />
        <ToolbarButton
          icon={<Grid3X3 size={15} />}
          label="Grid"
          active={props.showGrid}
          onClick={props.onToggleGrid}
        />
        <ToolbarButton
          icon={<PanelRight size={15} />}
          label="Inspector"
          active={props.showInspector}
          onClick={props.onToggleInspector}
        />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-label="Change canvas resolution"
          disabled={busy}
          onClick={props.onCanvasResolution}
          className="focus-ring hidden h-8 items-center gap-1.5 rounded-md border border-white/[.07] bg-black/20 px-2.5 text-[10px] font-medium text-zinc-400 transition hover:border-white/[.14] hover:bg-white/[.04] hover:text-zinc-200 disabled:opacity-50 xl:flex"
        >
          <ScanLine size={12} />
          {props.aspectRatio.split(' ')[0]} · {props.width} × {props.height}
        </button>
        <div className="flex h-8 items-center rounded-md border border-white/[.07] bg-black/20 p-0.5">
          {(['Turbo', 'Default', 'Quality'] as const).map((quality) => (
            <button
              key={quality}
              type="button"
              onClick={() => props.onQualityChange(quality)}
              className={`h-6 rounded px-2 text-[10px] font-semibold transition ${
                props.quality === quality
                  ? 'bg-white/[.09] text-zinc-100 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-300'
              }`}
            >
              {quality}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-zinc-600">
          <span
            className={`h-1.5 w-1.5 rounded-full ${props.connectionOnline ? 'bg-emerald-400 shadow-[0_0_7px_#34d399]' : 'bg-zinc-700'}`}
          />
          <Cloud size={13} />
        </div>
        <ToolbarButton icon={<Settings2 size={15} />} label="Settings" onClick={props.onSettings} />
        <motion.button
          type="button"
          whileHover={{ scale: 1.018 }}
          whileTap={{ scale: 0.98 }}
          disabled={busy}
          onClick={props.onGenerate}
          className="focus-ring relative flex h-9 min-w-[120px] items-center justify-center gap-2 overflow-hidden rounded-lg border border-violet-300/20 bg-gradient-to-b from-[#8f73ff] to-[#6e50e8] px-4 text-xs font-semibold text-white shadow-[0_8px_28px_rgba(101,70,224,.32),inset_0_1px_rgba(255,255,255,.28)] disabled:opacity-65"
        >
          {busy ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <Play size={14} fill="currentColor" />
          )}
          {busy ? props.progress.message : 'Generate'}
          <ChevronDown size={12} className="ml-0.5 opacity-60" />
        </motion.button>
      </div>
    </header>
  )
}
