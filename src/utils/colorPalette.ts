export const MAX_ELEMENT_PALETTE_COLORS = 5
export const MAX_GLOBAL_PALETTE_COLORS = 16

const FULL_HEX_COLOR = /^#[0-9A-F]{6}$/
const SHORT_HEX_COLOR = /^#([0-9A-F])([0-9A-F])([0-9A-F])$/

/** Converts supported CSS hex input to Ideogram's required uppercase #RRGGBB form. */
export function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim().toUpperCase()
  const candidate = trimmed.startsWith('#') ? trimmed : `#${trimmed}`
  if (FULL_HEX_COLOR.test(candidate)) return candidate
  const short = candidate.match(SHORT_HEX_COLOR)
  return short ? `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}` : null
}

/** Normalizes, de-duplicates, and caps an Ideogram palette. */
export function normalizeColorPalette(value: unknown, maxColors: number): string[] {
  if (!Array.isArray(value)) return []
  const limit = Math.max(0, Math.floor(maxColors))
  if (limit === 0) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const entry of value) {
    const color = normalizeHexColor(entry)
    if (!color || seen.has(color)) continue
    seen.add(color)
    result.push(color)
    if (result.length === limit) break
  }
  return result
}

export function normalizeElementColorPalette(value: unknown): string[] {
  return normalizeColorPalette(value, MAX_ELEMENT_PALETTE_COLORS)
}

export function normalizeGlobalColorPalette(value: unknown): string[] {
  return normalizeColorPalette(value, MAX_GLOBAL_PALETTE_COLORS)
}
