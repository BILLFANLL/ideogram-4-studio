export const RESOLUTION_ASPECT_RATIOS = [
  { value: '1:1 (Square)', ratio: [1, 1] },
  { value: '2:3 (Portrait Photo)', ratio: [2, 3] },
  { value: '3:2 (Photo)', ratio: [3, 2] },
  { value: '3:4 (Portrait Standard)', ratio: [3, 4] },
  { value: '4:3 (Standard)', ratio: [4, 3] },
  { value: '9:16 (Portrait Widescreen)', ratio: [9, 16] },
  { value: '16:9 (Widescreen)', ratio: [16, 9] },
  { value: '21:9 (Ultrawide)', ratio: [21, 9] },
] as const

export type ResolutionAspectRatio = (typeof RESOLUTION_ASPECT_RATIOS)[number]['value']
export type ResolutionSchemaSource = 'verified' | 'object_info'

interface NumericFieldSchema<TType extends 'FLOAT' | 'INT'> {
  readonly type: TType
  readonly default: number
  readonly min: number
  readonly max: number
  readonly step: number
  readonly tooltip: string
  readonly advanced?: boolean
}

export interface ResolutionSchema {
  readonly source: ResolutionSchemaSource
  readonly aspect_ratio: {
    readonly type: 'COMBO'
    readonly default: ResolutionAspectRatio
    readonly options: readonly ResolutionAspectRatio[]
    readonly multiselect: false
    readonly tooltip: string
  }
  readonly megapixels: NumericFieldSchema<'FLOAT'>
  readonly multiple: NumericFieldSchema<'INT'>
}

export interface ResolutionSelection {
  readonly aspect_ratio: ResolutionAspectRatio
  readonly megapixels: number
  readonly multiple: number
}

interface PixelDimensions {
  readonly width: number
  readonly height: number
}

export interface ResolutionDimensions {
  /** Direct outputs of ComfyUI's ResolutionSelector node. */
  readonly raw: PixelDimensions
  /** Dimensions consumed by this workflow after its ceil-to-16/min-256 expressions. */
  readonly effective: PixelDimensions
}

const ASPECT_RATIO_VALUES = RESOLUTION_ASPECT_RATIOS.map(({ value }) => value)
const ASPECT_RATIO_SET = new Set<string>(ASPECT_RATIO_VALUES)

export const VERIFIED_RESOLUTION_SCHEMA: ResolutionSchema = Object.freeze({
  source: 'verified',
  aspect_ratio: Object.freeze({
    type: 'COMBO',
    default: '1:1 (Square)',
    options: Object.freeze([...ASPECT_RATIO_VALUES]),
    multiselect: false,
    tooltip: 'The aspect ratio for the output dimensions.',
  }),
  megapixels: Object.freeze({
    type: 'FLOAT',
    default: 1,
    min: 0.1,
    max: 16,
    step: 0.1,
    tooltip: 'Target total megapixels. 1.0 MP ≈ 1024x1024 for square.',
  }),
  multiple: Object.freeze({
    type: 'INT',
    default: 8,
    min: 8,
    max: 128,
    step: 4,
    advanced: true,
    tooltip: 'Nearest multiple of the result to set the selected resolution to.',
  }),
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAspectRatio(value: unknown): value is ResolutionAspectRatio {
  return typeof value === 'string' && ASPECT_RATIO_SET.has(value)
}

function readRequiredInputs(response: unknown): Record<string, unknown> | undefined {
  if (!isRecord(response)) return undefined
  const node = isRecord(response.ResolutionSelector) ? response.ResolutionSelector : response
  if (!isRecord(node.input) || !isRecord(node.input.required)) return undefined
  return node.input.required
}

function parseNumericField<TType extends 'FLOAT' | 'INT'>(
  value: unknown,
  type: TType,
  fallback: NumericFieldSchema<TType>,
): NumericFieldSchema<TType> | undefined {
  if (!Array.isArray(value) || value[0] !== type || !isRecord(value[1])) return undefined
  const metadata = value[1]
  const numbers = [metadata.default, metadata.min, metadata.max, metadata.step]
  if (!numbers.every((number) => typeof number === 'number' && Number.isFinite(number))) {
    return undefined
  }
  const [defaultValue, min, max, step] = numbers as number[]
  const integersAreValid = type !== 'INT' || numbers.every((number) => Number.isSafeInteger(number))
  if (
    !integersAreValid ||
    min <= 0 ||
    step <= 0 ||
    min > defaultValue ||
    defaultValue > max ||
    (max - min) / step > 10_000
  ) {
    return undefined
  }
  return Object.freeze({
    type,
    default: defaultValue,
    min,
    max,
    step,
    tooltip: typeof metadata.tooltip === 'string' ? metadata.tooltip : fallback.tooltip,
    ...(type === 'INT' && metadata.advanced === true ? { advanced: true } : {}),
  })
}

/** Parses the live object_info response, returning the verified schema on any mismatch. */
export function parseResolutionSchema(response: unknown): ResolutionSchema {
  const required = readRequiredInputs(response)
  if (!required) return VERIFIED_RESOLUTION_SCHEMA

  const aspectField = required.aspect_ratio
  if (!Array.isArray(aspectField) || aspectField[0] !== 'COMBO' || !isRecord(aspectField[1])) {
    return VERIFIED_RESOLUTION_SCHEMA
  }
  const metadata = aspectField[1]
  const options = metadata.options
  if (
    !Array.isArray(options) ||
    options.length !== ASPECT_RATIO_VALUES.length ||
    !options.every(isAspectRatio) ||
    new Set(options).size !== ASPECT_RATIO_VALUES.length ||
    !isAspectRatio(metadata.default) ||
    metadata.multiselect !== false
  ) {
    return VERIFIED_RESOLUTION_SCHEMA
  }

  const megapixels = parseNumericField(
    required.megapixels,
    'FLOAT',
    VERIFIED_RESOLUTION_SCHEMA.megapixels,
  )
  const multiple = parseNumericField(required.multiple, 'INT', VERIFIED_RESOLUTION_SCHEMA.multiple)
  if (!megapixels || !multiple) return VERIFIED_RESOLUTION_SCHEMA

  return Object.freeze({
    source: 'object_info',
    aspect_ratio: Object.freeze({
      type: 'COMBO',
      default: metadata.default,
      options: Object.freeze([...options]),
      multiselect: false,
      tooltip:
        typeof metadata.tooltip === 'string'
          ? metadata.tooltip
          : VERIFIED_RESOLUTION_SCHEMA.aspect_ratio.tooltip,
    }),
    megapixels,
    multiple,
  })
}

function snapNumericField(value: unknown, field: NumericFieldSchema<'FLOAT' | 'INT'>): number {
  const candidate = typeof value === 'number' && Number.isFinite(value) ? value : field.default
  const clamped = Math.min(field.max, Math.max(field.min, candidate))
  const steps = Math.round((clamped - field.min) / field.step)
  const snapped = Number((field.min + steps * field.step).toFixed(12))
  return field.type === 'INT' ? Math.round(snapped) : snapped
}

/** Coerces persisted or form data onto the exact live ResolutionSelector grid. */
export function normalizeResolutionSelection(
  input: unknown,
  schema: ResolutionSchema = VERIFIED_RESOLUTION_SCHEMA,
): ResolutionSelection {
  const value = isRecord(input) ? input : {}
  const aspectRatio = schema.aspect_ratio.options.includes(
    value.aspect_ratio as ResolutionAspectRatio,
  )
    ? (value.aspect_ratio as ResolutionAspectRatio)
    : schema.aspect_ratio.default
  return {
    aspect_ratio: aspectRatio,
    megapixels: snapNumericField(value.megapixels, schema.megapixels),
    multiple: snapNumericField(value.multiple, schema.multiple),
  }
}

export function validateResolutionSelection(
  selection: ResolutionSelection,
  schema: ResolutionSchema = VERIFIED_RESOLUTION_SCHEMA,
): void {
  const normalized = normalizeResolutionSelection(selection, schema)
  if (
    normalized.aspect_ratio !== selection.aspect_ratio ||
    normalized.megapixels !== selection.megapixels ||
    normalized.multiple !== selection.multiple
  ) {
    throw new RangeError('ResolutionSelector values must match the API options and steps.')
  }
}

/** Matches Python 3 round(number) for finite numbers, including half-to-even ties. */
export function pythonRoundTiesToEven(value: number): number {
  if (!Number.isFinite(value)) throw new RangeError('Cannot round a non-finite number.')
  const lower = Math.floor(value)
  const fraction = value - lower
  if (fraction < 0.5) return lower
  if (fraction > 0.5) return lower + 1
  return lower % 2 === 0 ? lower : lower + 1
}

function findRatio(value: ResolutionAspectRatio) {
  const ratio = RESOLUTION_ASPECT_RATIOS.find((candidate) => candidate.value === value)
  if (!ratio) throw new RangeError(`Unsupported ResolutionSelector aspect ratio: ${value}`)
  return ratio.ratio
}

/** Reproduces ResolutionSelector and the attachment's downstream dimension expressions. */
export function calculateResolution(selection: ResolutionSelection): ResolutionDimensions {
  validateResolutionSelection(selection)
  const { megapixels, multiple } = selection
  if (!Number.isFinite(megapixels) || megapixels <= 0) {
    throw new RangeError('Megapixels must be a finite number greater than zero.')
  }
  if (!Number.isSafeInteger(multiple) || multiple <= 0) {
    throw new RangeError('Multiple must be a positive safe integer.')
  }
  const [widthRatio, heightRatio] = findRatio(selection.aspect_ratio)
  const totalPixels = megapixels * 1024 * 1024
  const scale = Math.sqrt(totalPixels / (widthRatio * heightRatio))
  const rawWidth = pythonRoundTiesToEven((widthRatio * scale) / multiple) * multiple
  const rawHeight = pythonRoundTiesToEven((heightRatio * scale) / multiple) * multiple
  const effective = (dimension: number) => Math.max(Math.ceil(dimension / 16) * 16, 256)
  return {
    raw: { width: rawWidth, height: rawHeight },
    effective: { width: effective(rawWidth), height: effective(rawHeight) },
  }
}

function normalizedDimensionError(actual: PixelDimensions, target: PixelDimensions): number {
  return (
    ((actual.width - target.width) / target.width) ** 2 +
    ((actual.height - target.height) / target.height) ** 2
  )
}

/** Migrates arbitrary legacy dimensions to the closest supported ratio and 0.1 MP step. */
export function inferResolutionSelection(
  width: number,
  height: number,
  schema: ResolutionSchema = VERIFIED_RESOLUTION_SCHEMA,
): ResolutionSelection {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new RangeError('Width and height must be finite numbers greater than zero.')
  }
  const targetRatio = width / height
  const aspectRatio = RESOLUTION_ASPECT_RATIOS.reduce((closest, candidate) => {
    const [closestWidth, closestHeight] = closest.ratio
    const [candidateWidth, candidateHeight] = candidate.ratio
    const closestError = Math.abs(Math.log(targetRatio / (closestWidth / closestHeight)))
    const candidateError = Math.abs(Math.log(targetRatio / (candidateWidth / candidateHeight)))
    return candidateError < closestError ? candidate : closest
  }).value

  const field = schema.megapixels
  const stepCount = Math.floor((field.max - field.min) / field.step + 1e-9)
  const target = { width, height }
  let bestMegapixels = field.min
  let bestError = Number.POSITIVE_INFINITY
  for (let index = 0; index <= stepCount; index += 1) {
    const megapixels = Number((field.min + field.step * index).toFixed(12))
    const dimensions = calculateResolution({ aspect_ratio: aspectRatio, megapixels, multiple: 8 })
    const error = normalizedDimensionError(dimensions.effective, target)
    if (error < bestError) {
      bestError = error
      bestMegapixels = megapixels
    }
  }
  return { aspect_ratio: aspectRatio, megapixels: bestMegapixels, multiple: 8 }
}
