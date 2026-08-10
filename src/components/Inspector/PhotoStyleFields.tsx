import type { CreativePhotoDirection } from '@/types'

import { Label, Select } from '../ui'
import { InspectorTextArea } from './InspectorFields'

interface PhotoStyleFieldsProps {
  value: CreativePhotoDirection
  onChange: (photo: CreativePhotoDirection) => void
}

const PHOTO_FIELDS: ReadonlyArray<{
  key: keyof CreativePhotoDirection
  label: string
  options: ReadonlyArray<{ label: string; value: string }>
}> = [
  {
    key: 'shot',
    label: 'Shot',
    options: [
      { label: 'Auto', value: '' },
      { label: 'Close-up', value: 'close-up' },
      { label: 'Medium shot', value: 'medium-shot' },
      { label: 'Macro', value: 'macro photograph' },
    ],
  },
  {
    key: 'viewpoint',
    label: 'Viewpoint',
    options: [
      { label: 'Auto', value: '' },
      { label: 'Eye level', value: 'eye-level view' },
      { label: 'Three-quarter', value: 'three-quarter front view' },
      { label: 'Profile', value: 'profile view' },
      { label: 'Top-down', value: 'top-down view' },
      { label: 'Rear view', value: 'rear view' },
    ],
  },
  {
    key: 'lens',
    label: 'Lens',
    options: [
      { label: 'Auto', value: '' },
      { label: '35mm · f/1.4', value: '35mm, f/1.4' },
      { label: '50mm', value: '50mm lens' },
      { label: '85mm · f/1.4', value: '85mm lens, f/1.4' },
      { label: 'Wide · f/8', value: 'wide angle, f/8' },
      { label: 'Telephoto', value: 'telephoto' },
    ],
  },
  {
    key: 'depthOfField',
    label: 'Depth of field',
    options: [
      { label: 'Auto', value: '' },
      { label: 'Shallow', value: 'shallow depth of field' },
      { label: 'Soft bokeh', value: 'soft creamy bokeh' },
      { label: 'Critical focus', value: 'critical focus with gentle defocus' },
      { label: 'Sharp focus', value: 'sharp focus' },
    ],
  },
  {
    key: 'film',
    label: 'Film / finish',
    options: [
      { label: 'Auto', value: '' },
      { label: 'Clean digital', value: 'clean digital clarity with no grain' },
      { label: '35mm film still', value: '35mm motion-picture film still with subtle grain' },
      { label: 'Portra 400', value: 'Kodak Portra 400 with fine grain' },
      { label: 'Long exposure', value: 'long exposure' },
    ],
  },
]

export function PhotoStyleFields({ value, onChange }: PhotoStyleFieldsProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {PHOTO_FIELDS.map((field) => {
          const id = `canvas-photo-${field.key}`
          const current = value[field.key]
          const known = field.options.some((option) => option.value === current)
          return (
            <div key={field.key} className="space-y-1.5 last:col-span-2">
              <Label htmlFor={id}>{field.label}</Label>
              <Select
                id={id}
                value={current}
                onChange={(event) => onChange({ ...value, [field.key]: event.target.value })}
                className="h-8 text-[10px]"
              >
                {!known && current && <option value={current}>Custom · {current}</option>}
                {field.options.map((option) => (
                  <option key={option.value || 'auto'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          )
        })}
      </div>
      <InspectorTextArea
        label="Custom photo details"
        rows={2}
        value={value.custom}
        placeholder="Camera, aperture, exposure, grain…"
        onChange={(event) => onChange({ ...value, custom: event.target.value })}
      />
    </div>
  )
}
