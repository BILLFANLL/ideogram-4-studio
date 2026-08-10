export const IDEOGRAM_COMPONENT_TYPES = [
  'image-region',
  'text-region',
  'background',
  'logo',
  'sticker',
  'shape',
  'frame',
] as const

/** Components that map directly to Ideogram's obj, text, or background schema. */
export type IdeogramComponentType = (typeof IDEOGRAM_COMPONENT_TYPES)[number]

/** Internal editor hierarchy; never appears in the draggable component library or model JSON. */
export type EditorElementType = 'group'

export type ElementType = IdeogramComponentType | EditorElementType

/** Read only at import/hydration boundaries so v1 workspaces can migrate safely. */
export type LegacyElementType =
  | 'reference-image'
  | 'mask'
  | 'prompt-block'
  | 'negative-prompt-block'
  | 'controlnet-block'
  | 'image-reference-block'
  | 'style-reference-block'
  | 'character-reference-block'

export interface BBox {
  x: number
  y: number
  width: number
  height: number
}

export interface ElementStyle {
  fill: string
  stroke: string
  strokeWidth: number
  borderRadius: number
  fontFamily: string
  fontSize: number
  fontWeight: number
  fontStyle: 'normal' | 'italic'
  textAlign: 'left' | 'center' | 'right'
  color: string
  visualDescription: string
  /** Ideogram element palette; compiler normalizes to uppercase #RRGGBB. */
  colorPalette: string[]
  typefaceCategory?: string
  textWeight?: string
  textCase?: string
  letterSpacing?: string
  textOrientation?: string
  textEffect?: string
}

export interface CanvasElement {
  id: string
  name: string
  type: ElementType
  bbox: BBox
  rotation: number
  opacity: number
  zIndex: number
  visible: boolean
  locked: boolean
  prompt: string
  negativePrompt: string
  text: string
  style: ElementStyle
  weight: number
  seed: number
  parentId?: string
}

export interface LegacyCanvasElement extends Omit<CanvasElement, 'type'> {
  type: LegacyElementType
  imageReference?: string
  controlNet?: string
  characterReference?: string
}

export interface LegacyComponentArchive {
  version: 1
  removedElements: LegacyCanvasElement[]
}

export interface CanvasViewport {
  zoom: number
  pan: { x: number; y: number }
  showGrid: boolean
  showGuides: boolean
  snapToGrid: boolean
  gridSize: number
}

export type CreativeMedium =
  'auto' | 'photograph' | 'illustration' | 'painting' | '3d-render' | 'graphic-design'

export type CreativeStylePreset =
  | 'none'
  | 'iphone-photo'
  | '35mm-film-photograph'
  | 'studio-ghibli-animation'
  | 'pixar-3d-animation'
  | 'editorial-digital-painting'
  | 'flat-vector-illustration'

export type CreativeLighting =
  | 'auto'
  | 'ambient-natural-light'
  | 'natural-daylight'
  | 'overcast-daylight'
  | 'diffused-daylight'
  | 'soft-late-afternoon-light'
  | 'cool-overcast-dusk-light'
  | 'low-angle-late-afternoon-light'
  | 'north-facing-window-daylight'
  | 'cool-open-shade'
  | 'flat-illustrated-light'
  | 'golden-hour-backlighting'
  | 'even-diffuse-studio-lighting'
  | 'low-key-deep-shadows'
  | 'rim-light-dramatic-shadows'
  | 'bright-afternoon-sunlight'
  | 'overcast-diffused-soft-shadows'

export type CreativeWhiteBalance = 'auto' | 'neutral-white-balance' | 'cool-neutral-white-balance'

export type CreativeComposition =
  | 'auto'
  | 'off-center'
  | 'rule-of-thirds'
  | 'asymmetrical'
  | 'leading-lines'
  | 'centered'
  | 'symmetrical'

export interface CreativePhotoDirection {
  shot: string
  viewpoint: string
  lens: string
  depthOfField: string
  film: string
  /** Free-form camera/capture details supported by the official `photo` string field. */
  custom: string
}

/** Canvas-wide intent compiled into official caption fields or descriptive prose. */
export interface CanvasCreativeDirection {
  prompt: string
  negativePrompt: string
  medium: CreativeMedium
  style: CreativeStylePreset
  lighting: CreativeLighting
  whiteBalance: CreativeWhiteBalance
  composition: CreativeComposition
  /** Fields compiled into Ideogram 4's official style_description schema. */
  aesthetics: string[]
  photo: CreativePhotoDirection
  artStyle: string
  colorPalette: string[]
  sceneDensity: string
}

/** API-native inputs for ComfyUI's ResolutionSelector node. */
export type IdeogramAspectRatio =
  | '1:1 (Square)'
  | '2:3 (Portrait Photo)'
  | '3:2 (Photo)'
  | '3:4 (Portrait Standard)'
  | '4:3 (Standard)'
  | '9:16 (Portrait Widescreen)'
  | '16:9 (Widescreen)'
  | '21:9 (Ultrawide)'

export interface CanvasFormat {
  aspect_ratio: IdeogramAspectRatio
  megapixels: number
  multiple: number
}

export interface CanvasDocument {
  id: string
  name: string
  width: number
  height: number
  format: CanvasFormat
  creativeDirection: CanvasCreativeDirection
  background: string
  elements: CanvasElement[]
  legacyArchive?: LegacyComponentArchive
  viewport: CanvasViewport
  updatedAt: string
}

export type QualityPreset = 'Quality' | 'Default' | 'Turbo'

export interface WorkflowOptions {
  seed: number
  quality: QualityPreset
}

export interface WorkflowConfig extends WorkflowOptions, CanvasFormat {
  width: number
  height: number
}

export interface StructuredPromptObjectElement {
  type: 'obj'
  bbox?: [number, number, number, number]
  text?: never
  desc: string
  color_palette?: string[]
}

export interface StructuredPromptTextElement {
  type: 'text'
  bbox?: [number, number, number, number]
  text: string
  desc: string
  color_palette?: string[]
}

export type StructuredPromptElement = StructuredPromptObjectElement | StructuredPromptTextElement

interface StructuredPromptStyleBase {
  aesthetics: string
  lighting: string
  medium: string
  color_palette?: string[]
}

export interface StructuredPromptPhotoStyle extends StructuredPromptStyleBase {
  photo: string
  art_style?: never
}

export interface StructuredPromptArtStyle extends StructuredPromptStyleBase {
  art_style: string
  photo?: never
}

export type StructuredPromptStyleDescription = StructuredPromptPhotoStyle | StructuredPromptArtStyle

export interface StructuredPrompt {
  high_level_description: string
  style_description?: StructuredPromptStyleDescription
  compositional_deconstruction: {
    background: string
    elements: StructuredPromptElement[]
  }
}

export type PromptView = 'raw' | 'json' | 'rendered'

export type AppTheme = 'light' | 'dark'

export interface PromptState {
  rawPrompt: string
  structuredPrompt: StructuredPrompt
  renderedPrompt: string
  systemTemplate: string
  view: PromptView
}

export interface ComfySettings {
  serverUrl: string
  apiKey: string
  timeout: number
  reconnect: boolean
  retry: number
  historyLimit: number
  proxy: string
}

export interface ConnectionState {
  status: 'idle' | 'testing' | 'connected' | 'error'
  message: string
  latency?: number
}

export interface ComfyImageRef {
  filename: string
  subfolder: string
  type: string
}

export interface GenerationRecord {
  id: string
  promptId: string
  imageUrl: string
  imageRef?: ComfyImageRef
  prompt: string
  workflow: Record<string, unknown>
  seed: number
  quality: QualityPreset
  width: number
  height: number
  format?: CanvasFormat
  createdAt: string
}

export interface WorkspaceFile {
  schemaVersion: 2
  canvas: CanvasDocument
  workflow: WorkflowOptions
  history: GenerationRecord[]
  exportedAt: string
}

export interface GenerationProgress {
  phase: 'idle' | 'compiling' | 'queued' | 'generating' | 'loading' | 'complete' | 'error'
  progress: number
  message: string
  promptId?: string
}

export interface ImageProvider {
  id: string
  name: string
  buildPrompt(canvas: CanvasDocument): StructuredPrompt
  buildWorkflow(prompt: StructuredPrompt, config: WorkflowConfig): Record<string, unknown>
  generate(workflow: Record<string, unknown>, settings: ComfySettings): Promise<string>
  poll(promptId: string, settings: ComfySettings): Promise<ComfyImageRef[]>
}

export interface DragItem {
  kind: 'studio-component'
  type: IdeogramComponentType
  label: string
}
