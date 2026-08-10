export interface InspectorValues {
  name: string
  prompt: string
  negativePrompt: string
  text: string
  weight: number
  seed: number
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  visualDescription: string
  fill: string
  stroke: string
  strokeWidth: number
  borderRadius: number
  color: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  fontStyle: 'normal' | 'italic'
  textAlign: 'left' | 'center' | 'right'
  colorPalette: string[]
  typefaceCategory: string
  textWeight: string
  textCase: string
  letterSpacing: string
  textOrientation: string
  textEffect: string
}
