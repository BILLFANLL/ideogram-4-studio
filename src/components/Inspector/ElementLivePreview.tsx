import { typographyPreviewStyle } from '@/utils/typographyPreview'

import type { CanvasElement } from '../../types'

interface ElementLivePreviewProps {
  element: CanvasElement
}

export function ElementLivePreview({ element }: ElementLivePreviewProps) {
  const style = element.style
  const widthRatio = Math.max(22, Math.min(92, element.bbox.width / 5))
  const heightRatio = Math.max(20, Math.min(80, element.bbox.height / 4))
  const showsText =
    element.type === 'text-region' || element.type === 'logo' || element.type === 'sticker'
  const previewText = showsText ? element.text || element.name : element.name
  const { transform: typographyTransform, ...typographyStyle } = showsText
    ? typographyPreviewStyle(style, { fontScale: 1 / 3, minFontSize: 8, maxFontSize: 24 })
    : {}
  return (
    <div className="theme-checkerboard relative grid h-32 place-items-center overflow-hidden rounded-xl border border-white/10">
      <div
        className="grid place-items-center overflow-hidden border text-center text-[9px] shadow-xl transition-all duration-300"
        style={{
          width: `${widthRatio}%`,
          height: `${heightRatio}%`,
          transform: [`rotate(${element.rotation}deg)`, typographyTransform]
            .filter(Boolean)
            .join(' '),
          opacity: element.opacity,
          background: style.fill,
          borderColor: style.stroke,
          borderWidth: Math.min(style.strokeWidth, 4),
          borderRadius: Math.min(style.borderRadius, 18),
          color: style.color,
          ...typographyStyle,
        }}
      >
        {previewText}
      </div>
      {style.colorPalette?.length > 0 && (
        <div
          className="absolute left-2 top-2 flex overflow-hidden rounded-md border border-black/30 shadow-lg"
          aria-label="Element color palette"
        >
          {style.colorPalette.map((color) => (
            <span key={color} className="size-3" style={{ backgroundColor: color }} title={color} />
          ))}
        </div>
      )}
      <span className="absolute bottom-1.5 right-2 text-[9px] tabular-nums text-zinc-700">
        {Math.round(element.bbox.width)} × {Math.round(element.bbox.height)}
      </span>
    </div>
  )
}
