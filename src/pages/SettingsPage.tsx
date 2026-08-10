import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ServerCog, Sparkles } from 'lucide-react'
import { SettingsPanel } from '@/components/Settings'

export function SettingsPage({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-[100] flex flex-col bg-[#08090c]"
    >
      <header className="glass-panel flex h-14 shrink-0 items-center border-b px-4">
        <button
          type="button"
          onClick={onClose}
          className="focus-ring flex h-8 items-center gap-2 rounded-lg px-2 text-xs text-zinc-400 transition hover:bg-white/[.05] hover:text-zinc-100"
        >
          <ArrowLeft size={14} /> Back to studio
        </button>
        <div className="mx-auto flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-500/15 text-violet-300">
            <ServerCog size={14} />
          </span>
          <span className="text-sm font-semibold text-zinc-200">Studio Settings</span>
        </div>
        <div className="flex w-[115px] items-center justify-end gap-1.5 text-[10px] text-zinc-600">
          <Sparkles size={11} /> Ideogram 4
        </div>
      </header>
      <div className="min-h-0 flex-1">
        <SettingsPanel />
      </div>
    </motion.div>
  )
}
