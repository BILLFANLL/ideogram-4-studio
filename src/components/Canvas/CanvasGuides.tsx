interface CanvasGuidesProps {
  width: number
  height: number
  showGrid: boolean
  showGuides: boolean
  gridSize: number
}

export function CanvasGuides({ width, height, showGrid, showGuides, gridSize }: CanvasGuidesProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[9999] overflow-hidden">
      {showGrid && (
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)',
            backgroundSize: `${gridSize}px ${gridSize}px`,
          }}
        />
      )}
      {showGuides && (
        <>
          <span className="absolute inset-y-0 left-1/2 w-px bg-fuchsia-400/55" />
          <span className="absolute inset-x-0 top-1/2 h-px bg-fuchsia-400/55" />
          <span className="absolute left-[33.333%] top-0 h-full w-px bg-cyan-400/15" />
          <span className="absolute left-[66.666%] top-0 h-full w-px bg-cyan-400/15" />
          <span className="absolute left-0 top-[33.333%] h-px w-full bg-cyan-400/15" />
          <span className="absolute left-0 top-[66.666%] h-px w-full bg-cyan-400/15" />
        </>
      )}
      <span className="sr-only">
        Canvas {width} by {height}
      </span>
    </div>
  )
}
