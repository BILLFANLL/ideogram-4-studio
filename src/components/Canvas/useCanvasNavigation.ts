import { useCallback, useEffect, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent, RefObject, WheelEvent } from 'react'

import { useCanvasStore, useSelectionStore } from '@/store'

export function useCanvasNavigation(
  containerRef: RefObject<HTMLDivElement | null>,
  artboardRef: RefObject<HTMLDivElement | null>,
) {
  const panStart = useRef<{
    x: number
    y: number
    panX: number
    panY: number
  } | null>(null)
  const marqueeStart = useRef<{ x: number; y: number; additive: boolean } | null>(null)
  const spacePressed = useRef(false)
  const document = useCanvasStore((state) => state.document)
  const previousCanvas = useRef(`${document.id}:${document.width}:${document.height}`)
  const setZoom = useCanvasStore((state) => state.setZoom)
  const setPan = useCanvasStore((state) => state.setPan)
  const panBy = useCanvasStore((state) => state.panBy)
  const marquee = useSelectionStore((state) => state.marquee)
  const selectOnly = useSelectionStore((state) => state.selectOnly)
  const selectInMarquee = useSelectionStore((state) => state.selectInMarquee)
  const setMarquee = useSelectionStore((state) => state.setMarquee)
  const viewport = document.viewport

  const pointInCanvas = useCallback(
    (clientX: number, clientY: number) => {
      const rect = artboardRef.current?.getBoundingClientRect()
      if (!rect) return { x: 0, y: 0 }
      return {
        x: (clientX - rect.left) / viewport.zoom,
        y: (clientY - rect.top) / viewport.zoom,
      }
    },
    [artboardRef, viewport.zoom],
  )

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.code === 'Space') spacePressed.current = true
    }
    const up = (event: KeyboardEvent) => {
      if (event.code === 'Space') spacePressed.current = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  const onWorkspacePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button === 1 || (event.button === 0 && spacePressed.current)) {
      event.currentTarget.setPointerCapture(event.pointerId)
      panStart.current = {
        x: event.clientX,
        y: event.clientY,
        panX: viewport.pan.x,
        panY: viewport.pan.y,
      }
    } else if (event.target === event.currentTarget && event.button === 0) {
      selectOnly(null)
    }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (panStart.current) {
      setPan({
        x: panStart.current.panX + event.clientX - panStart.current.x,
        y: panStart.current.panY + event.clientY - panStart.current.y,
      })
    }
    if (marqueeStart.current) {
      const point = pointInCanvas(event.clientX, event.clientY)
      const start = marqueeStart.current
      setMarquee({
        x: Math.min(start.x, point.x),
        y: Math.min(start.y, point.y),
        width: Math.abs(point.x - start.x),
        height: Math.abs(point.y - start.y),
      })
    }
  }

  const onPointerUp = () => {
    panStart.current = null
    if (marqueeStart.current && marquee) {
      selectInMarquee(document.elements, marquee, marqueeStart.current.additive ? 'add' : 'replace')
    }
    marqueeStart.current = null
    setMarquee(null)
  }

  const onArtboardPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || spacePressed.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = pointInCanvas(event.clientX, event.clientY)
    marqueeStart.current = { ...point, additive: event.shiftKey }
    setMarquee({ ...point, width: 0, height: 0 })
    if (!event.shiftKey) selectOnly(null)
  }

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (event.ctrlKey || event.metaKey) {
      setZoom(viewport.zoom * Math.exp(-event.deltaY * 0.003))
    } else {
      panBy({ x: -event.deltaX, y: -event.deltaY })
    }
  }

  const fitCanvas = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    setZoom(Math.min(1, (rect.width - 120) / document.width, (rect.height - 120) / document.height))
    setPan({ x: 0, y: 0 })
  }, [containerRef, document.height, document.width, setPan, setZoom])

  useEffect(() => {
    const signature = `${document.id}:${document.width}:${document.height}`
    if (signature === previousCanvas.current) return
    previousCanvas.current = signature
    const frame = window.requestAnimationFrame(fitCanvas)
    return () => window.cancelAnimationFrame(frame)
  }, [document.height, document.id, document.width, fitCanvas])

  return {
    pointInCanvas,
    onWorkspacePointerDown,
    onPointerMove,
    onPointerUp,
    onArtboardPointerDown,
    onWheel,
    fitCanvas,
  }
}
