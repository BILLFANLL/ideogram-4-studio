import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Ideogram Studio rendering error', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <main className="grid h-full w-full place-items-center bg-[#08090c] p-8">
        <div className="w-full max-w-md rounded-2xl border border-rose-400/15 bg-white/[.035] p-6 text-center shadow-panel">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-rose-500/10 text-rose-300">
            <AlertTriangle size={20} />
          </span>
          <h1 className="mt-4 text-base font-semibold text-zinc-100">
            The studio hit an unexpected error
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            Your workspace is stored locally. Reload the editor to restore it safely.
          </p>
          <pre className="mt-4 max-h-28 overflow-auto rounded-lg bg-black/25 p-3 text-left text-[10px] text-rose-200/70">
            {this.state.error.message}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="focus-ring mx-auto mt-4 flex h-9 items-center gap-2 rounded-lg bg-violet-500 px-4 text-xs font-semibold text-white hover:bg-violet-400"
          >
            <RotateCcw size={13} /> Reload studio
          </button>
        </div>
      </main>
    )
  }
}
