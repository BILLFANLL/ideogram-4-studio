import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { CanvasElement } from '../../types'
import { Label, ScrollArea, Slider, Switch } from '../ui'
import { ElementPromptFields } from './ElementPromptFields'
import { ElementStyleFields } from './ElementStyleFields'
import { ElementLivePreview } from './ElementLivePreview'
import { InspectorField, NumericGrid } from './InspectorFields'
import { InspectorSection } from './InspectorSection'
import { ModelSupportNotice } from './ModelSupportNotice'
import type { InspectorValues } from './inspectorFormTypes'

interface InspectorFormProps {
  element: CanvasElement
  onUpdate: (patch: Partial<CanvasElement>) => void
}

const toValues = (element: CanvasElement): InspectorValues => ({
  name: element.name,
  prompt: element.prompt,
  negativePrompt: element.negativePrompt,
  text: element.text,
  weight: element.weight,
  seed: element.seed,
  ...element.bbox,
  rotation: element.rotation,
  opacity: element.opacity * 100,
  visualDescription: element.style.visualDescription,
  fill: element.style.fill,
  stroke: element.style.stroke,
  strokeWidth: element.style.strokeWidth,
  borderRadius: element.style.borderRadius,
  color: element.style.color,
  fontFamily: element.style.fontFamily,
  fontSize: element.style.fontSize,
  fontWeight: element.style.fontWeight,
  fontStyle: element.style.fontStyle,
  textAlign: element.style.textAlign,
  colorPalette: element.style.colorPalette ?? [],
  typefaceCategory: element.style.typefaceCategory ?? '',
  textWeight: element.style.textWeight ?? '',
  textCase: element.style.textCase ?? '',
  letterSpacing: element.style.letterSpacing ?? '',
  textOrientation: element.style.textOrientation ?? '',
  textEffect: element.style.textEffect ?? '',
})

export function InspectorForm({ element, onUpdate }: InspectorFormProps) {
  const { control, register, reset, setValue } = useForm<InspectorValues>({
    defaultValues: toValues(element),
  })
  const [livePreview, setLivePreview] = useState(true)
  const selectedId = useRef(element.id)
  const lastCommitted = useRef(JSON.stringify(toValues(element)))
  const watchedValues = useWatch({ control })
  const serializedValues = JSON.stringify(watchedValues)

  // Reflect canvas-driven transforms without overwriting an in-progress form edit.
  useEffect(() => {
    const nextValues = toValues(element)
    const serializedElement = JSON.stringify(nextValues)
    const switchedElement = selectedId.current !== element.id
    const changedOutsideForm =
      serializedElement !== lastCommitted.current && serializedElement !== serializedValues
    if (!switchedElement && !changedOutsideForm) return
    selectedId.current = element.id
    lastCommitted.current = serializedElement
    reset(nextValues)
  }, [element, reset, serializedValues])

  // Batch rapid field changes into a single undoable canvas-store update.
  useEffect(() => {
    if (serializedValues === lastCommitted.current) return
    const timer = window.setTimeout(() => {
      const value = JSON.parse(serializedValues) as Partial<InspectorValues>
      lastCommitted.current = serializedValues
      onUpdate({
        name: value.name ?? '',
        prompt: value.prompt ?? '',
        negativePrompt: value.negativePrompt ?? '',
        text: value.text ?? '',
        weight: Number(value.weight ?? 1),
        seed: Math.max(0, Math.round(Number(value.seed ?? 0))),
        rotation: Number(value.rotation ?? 0),
        opacity: Number(value.opacity ?? 100) / 100,
        bbox: {
          x: Number(value.x ?? 0),
          y: Number(value.y ?? 0),
          width: Number(value.width ?? 1),
          height: Number(value.height ?? 1),
        },
        style: {
          visualDescription: value.visualDescription ?? '',
          fill: value.fill ?? '',
          stroke: value.stroke ?? '',
          strokeWidth: Number(value.strokeWidth ?? 0),
          borderRadius: Number(value.borderRadius ?? 0),
          color: value.color ?? '',
          fontFamily: value.fontFamily ?? '',
          fontSize: Number(value.fontSize ?? 16),
          fontWeight: Number(value.fontWeight ?? 400),
          fontStyle: value.fontStyle ?? 'normal',
          textAlign: value.textAlign ?? 'left',
          colorPalette: value.colorPalette ?? [],
          typefaceCategory: value.typefaceCategory ?? '',
          textWeight: value.textWeight ?? '',
          textCase: value.textCase ?? '',
          letterSpacing: value.letterSpacing ?? '',
          textOrientation: value.textOrientation ?? '',
          textEffect: value.textEffect ?? '',
        },
      })
    }, 180)
    return () => window.clearTimeout(timer)
  }, [onUpdate, serializedValues])

  const opacity = watchedValues.opacity ?? 100
  const weight = watchedValues.weight ?? 1
  const previewElement = useMemo(
    () => ({ ...element, opacity: Number(opacity) / 100 }),
    [element, opacity],
  )
  const number = { valueAsNumber: true }
  const supportsVisibleText =
    element.type === 'text-region' || element.type === 'logo' || element.type === 'sticker'
  const supportsTypography = supportsVisibleText
  const isEditorGroup = element.type === 'group'

  return (
    <ScrollArea className="min-h-0 flex-1">
      <form onSubmit={(event) => event.preventDefault()}>
        <ModelSupportNotice type={element.type} />
        <InspectorSection title="Layer">
          <InspectorField label="Name" {...register('name')} />
          <NumericGrid
            fields={[
              { label: 'X', input: register('x', number) },
              { label: 'Y', input: register('y', number) },
              { label: 'W', input: { ...register('width', number), min: 1 } },
              { label: 'H', input: { ...register('height', number), min: 1 } },
            ]}
          />
          <NumericGrid
            fields={[
              { label: 'R°', input: register('rotation', number) },
              {
                label: 'Seed',
                input: { ...register('seed', number), min: 0, step: 1 },
              },
            ]}
          />
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Label>Opacity</Label>
              <span className="text-[10px] text-zinc-500">{Math.round(opacity)}%</span>
            </div>
            <Slider
              min={0}
              max={100}
              value={opacity}
              aria-label="Opacity"
              onValueChange={(v) => setValue('opacity', v, { shouldDirty: true })}
            />
          </div>
        </InspectorSection>
        {!isEditorGroup && (
          <ElementPromptFields
            supportsVisibleText={supportsVisibleText}
            weight={Number(weight)}
            register={register}
            setValue={setValue}
          />
        )}
        {!isEditorGroup && (
          <ElementStyleFields
            values={watchedValues}
            supportsElementPalette={element.type !== 'background'}
            supportsTypography={supportsTypography}
            register={register}
            setValue={setValue}
          />
        )}
        {!isEditorGroup && (
          <InspectorSection title="Live Preview">
            <div className="flex items-center justify-between">
              <Label htmlFor="live-preview">Show preview</Label>
              <Switch id="live-preview" checked={livePreview} onCheckedChange={setLivePreview} />
            </div>
            {livePreview && <ElementLivePreview element={previewElement} />}
          </InspectorSection>
        )}
      </form>
    </ScrollArea>
  )
}
