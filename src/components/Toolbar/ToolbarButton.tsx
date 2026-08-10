import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode
  label: string
  shortcut?: string
  active?: boolean
}

export function ToolbarButton({
  icon,
  label,
  shortcut,
  active,
  className = '',
  ...props
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={shortcut ? `${label} · ${shortcut}` : label}
      aria-label={label}
      className={`focus-ring group relative flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition-all duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? 'border-violet-400/35 bg-violet-500/15 text-violet-200 shadow-[inset_0_1px_rgba(255,255,255,.08)]'
          : 'border-transparent text-zinc-500 hover:border-white/[.07] hover:bg-white/[.055] hover:text-zinc-200'
      } ${className}`}
      {...props}
    >
      {icon}
      <span className="hidden 2xl:inline">{label}</span>
    </button>
  )
}
