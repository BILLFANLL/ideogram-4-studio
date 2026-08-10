import type { UseFormRegister, UseFormSetValue } from 'react-hook-form'

import type { ElementStyle } from '@/types'
import type { TypographyPreset } from '@/services/typography'

import { Label, Select } from '../ui'
import { ElementColorPaletteField } from './ElementColorPaletteField'
import { InspectorField, InspectorTextArea, NumericGrid } from './InspectorFields'
import { InspectorSection } from './InspectorSection'
import type { InspectorValues } from './inspectorFormTypes'
import { PaintColorField } from './PaintColorField'
import { TypographyControls } from './TypographyControls'
import { TypographyPresetPicker } from './TypographyPresetPicker'

interface ElementStyleFieldsProps {
  values: Partial<InspectorValues>
  supportsElementPalette: boolean
  supportsTypography: boolean
  register: UseFormRegister<InspectorValues>
  setValue: UseFormSetValue<InspectorValues>
}

export function ElementStyleFields({
  values,
  supportsElementPalette,
  supportsTypography,
  register,
  setValue,
}: ElementStyleFieldsProps) {
  const number = { valueAsNumber: true }
  const typography = values as Pick<
    ElementStyle,
    | 'typefaceCategory'
    | 'textWeight'
    | 'textCase'
    | 'letterSpacing'
    | 'textOrientation'
    | 'textEffect'
  >
  const applyTypographyPreset = (preset: TypographyPreset) => {
    const { style } = preset
    setValue('fontFamily', style.fontFamily, { shouldDirty: true })
    setValue('fontSize', style.fontSize, { shouldDirty: true })
    setValue('fontWeight', style.fontWeight, { shouldDirty: true })
    setValue('fontStyle', style.fontStyle, { shouldDirty: true })
    setValue('textAlign', style.textAlign, { shouldDirty: true })
    setValue('typefaceCategory', style.typefaceCategory, { shouldDirty: true })
    setValue('textWeight', style.textWeight, { shouldDirty: true })
    setValue('textCase', style.textCase, { shouldDirty: true })
    setValue('letterSpacing', style.letterSpacing, { shouldDirty: true })
    setValue('textOrientation', style.textOrientation, { shouldDirty: true })
    setValue('textEffect', style.textEffect, { shouldDirty: true })
  }

  return (
    <>
      <InspectorSection title="Style">
        <InspectorTextArea label="Visual description" rows={3} {...register('visualDescription')} />
        <div className="grid grid-cols-2 gap-2">
          <PaintColorField
            id="element-fill"
            label="Fill"
            value={values.fill ?? ''}
            palette={values.colorPalette ?? []}
            onChange={(fill) => setValue('fill', fill, { shouldDirty: true })}
          />
          <PaintColorField
            id="element-stroke"
            label="Stroke"
            value={values.stroke ?? ''}
            palette={values.colorPalette ?? []}
            onChange={(stroke) => setValue('stroke', stroke, { shouldDirty: true })}
          />
        </div>
        <NumericGrid
          fields={[
            { label: 'SW', input: { ...register('strokeWidth', number), min: 0 } },
            { label: 'R', input: { ...register('borderRadius', number), min: 0 } },
          ]}
        />
        {supportsElementPalette && (
          <ElementColorPaletteField
            value={values.colorPalette ?? []}
            onChange={(colorPalette) =>
              setValue('colorPalette', colorPalette, { shouldDirty: true })
            }
          />
        )}
        {supportsTypography && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <InspectorField label="Text color" {...register('color')} />
              <InspectorField label="Font size" type="number" {...register('fontSize', number)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="font-style">Font style</Label>
                <Select id="font-style" {...register('fontStyle')}>
                  <option value="normal">Upright</option>
                  <option value="italic">Italic</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="text-align">Alignment</Label>
                <Select id="text-align" {...register('textAlign')}>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </Select>
              </div>
            </div>
          </>
        )}
      </InspectorSection>
      {supportsTypography && (
        <InspectorSection title="Ideogram Typography">
          <TypographyPresetPicker
            style={values as Partial<ElementStyle>}
            onApply={applyTypographyPreset}
          />
          <div className="h-px bg-white/[0.06]" />
          <TypographyControls
            style={typography}
            onChange={(key, value) => setValue(key, value, { shouldDirty: true })}
          />
        </InspectorSection>
      )}
    </>
  )
}
