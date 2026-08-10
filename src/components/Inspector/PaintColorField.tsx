import { Input, Label, cn } from '../ui'

interface PaintColorFieldProps {
  id: string
  label: string
  value: string
  palette: string[]
  onChange: (value: string) => void
}

const RGB_COLOR =
  /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i

function channelToHex(channel: string) {
  return Math.min(255, Number(channel)).toString(16).padStart(2, '0')
}

/** Returns a safe value for the native picker without rewriting the stored CSS paint. */
function toPickerColor(value: string, fallback: string) {
  const hex = value.trim().match(/^#([\da-f]{6})(?:[\da-f]{2})?$/i)
  if (hex) return `#${hex[1]}`

  const shortHex = value.trim().match(/^#([\da-f])([\da-f])([\da-f])$/i)
  if (shortHex)
    return `#${shortHex
      .slice(1)
      .map((part) => `${part}${part}`)
      .join('')}`

  const rgb = value.trim().match(RGB_COLOR)
  if (rgb) return `#${rgb.slice(1, 4).map(channelToHex).join('')}`

  return /^#[\da-f]{6}$/i.test(fallback) ? fallback : '#7C3AED'
}

export function PaintColorField({ id, label, value, palette, onChange }: PaintColorFieldProps) {
  const pickerColor = toPickerColor(value, palette[0] ?? '#7C3AED')
  const selectedColor = value.trim().toUpperCase()

  return (
    <fieldset className="min-w-0 space-y-1.5">
      <Label htmlFor={`${id}-value`}>{label}</Label>
      <div className="flex min-w-0 items-center gap-1.5">
        <label
          className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-white/10 shadow-inner outline-none transition hover:-translate-y-px hover:border-white/25 focus-within:border-violet-400/60 focus-within:ring-2 focus-within:ring-violet-500/20"
          style={{
            backgroundColor: '#18181B',
            backgroundImage:
              'linear-gradient(45deg,#3F3F46 25%,transparent 25%),linear-gradient(-45deg,#3F3F46 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#3F3F46 75%),linear-gradient(-45deg,transparent 75%,#3F3F46 75%)',
            backgroundPosition: '0 0,0 4px,4px -4px,-4px 0',
            backgroundSize: '8px 8px',
          }}
          title={`Choose ${label.toLowerCase()} color`}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: value }}
          />
          <input
            type="color"
            value={pickerColor}
            aria-label={`Choose ${label.toLowerCase()} color`}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            onChange={(event) => onChange(event.target.value.toUpperCase())}
          />
        </label>
        <Input
          id={`${id}-value`}
          value={value}
          aria-label={`${label} CSS color`}
          spellCheck={false}
          placeholder="transparent"
          className="h-9 min-w-0 flex-1 font-mono text-[11px]"
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {palette.length > 0 && (
        <div className="flex flex-wrap gap-1" role="group" aria-label={`${label} palette colors`}>
          {palette.map((color) => {
            const selected = color.toUpperCase() === selectedColor
            return (
              <button
                key={color}
                type="button"
                title={`Use ${color}`}
                aria-label={`Use ${color} for ${label.toLowerCase()}`}
                aria-pressed={selected}
                className={cn(
                  'size-5 rounded-md border border-white/15 shadow-sm outline-none transition hover:-translate-y-px hover:scale-105 hover:border-white/40 focus-visible:ring-2 focus-visible:ring-violet-400/70',
                  selected && 'ring-2 ring-violet-400/80 ring-offset-1 ring-offset-zinc-950',
                )}
                style={{ backgroundColor: color }}
                onClick={() => onChange(color.toUpperCase())}
              />
            )
          })}
        </div>
      )}
    </fieldset>
  )
}
