import { AlertCircle, CheckCircle2, Circle, LoaderCircle } from 'lucide-react'
import type { ConnectionState } from '../../types'
import { cn } from '../ui'

export function ConnectionStatus({ connection }: { connection: ConnectionState }) {
  const Icon =
    connection.status === 'connected'
      ? CheckCircle2
      : connection.status === 'error'
        ? AlertCircle
        : connection.status === 'testing'
          ? LoaderCircle
          : Circle
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-black/20 p-3 text-zinc-500',
        connection.status === 'connected' &&
          'border-emerald-400/20 bg-emerald-500/[0.06] text-emerald-300',
        connection.status === 'error' && 'border-red-400/20 bg-red-500/[0.06] text-red-300',
      )}
    >
      <Icon
        aria-hidden
        className={cn('mt-0.5 size-4 shrink-0', connection.status === 'testing' && 'animate-spin')}
      />
      <div className="min-w-0">
        <p className="text-xs font-medium capitalize">
          {connection.status === 'idle' ? 'Not tested' : connection.status}
        </p>
        <p className="mt-0.5 break-words text-[11px] leading-relaxed opacity-75">
          {connection.message || 'Test your ComfyUI server before generating.'}
        </p>
      </div>
      {connection.latency !== undefined && (
        <span className="ml-auto shrink-0 text-[10px] tabular-nums opacity-70">
          {connection.latency} ms
        </span>
      )}
    </div>
  )
}
