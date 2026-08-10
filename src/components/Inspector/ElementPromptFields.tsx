import type { UseFormRegister, UseFormSetValue } from 'react-hook-form'

import { Label, Slider } from '../ui'
import { InspectorTextArea } from './InspectorFields'
import { InspectorSection } from './InspectorSection'
import type { InspectorValues } from './inspectorFormTypes'

interface ElementPromptFieldsProps {
  supportsVisibleText: boolean
  weight: number
  register: UseFormRegister<InspectorValues>
  setValue: UseFormSetValue<InspectorValues>
}

export function ElementPromptFields({
  supportsVisibleText,
  weight,
  register,
  setValue,
}: ElementPromptFieldsProps) {
  return (
    <InspectorSection title="Prompt">
      {supportsVisibleText && (
        <InspectorTextArea label="Visible text" rows={2} {...register('text')} />
      )}
      <InspectorTextArea label="Prompt" rows={4} {...register('prompt')} />
      <InspectorTextArea label="Negative Prompt" rows={3} {...register('negativePrompt')} />
      <div className="space-y-1.5">
        <div className="flex justify-between">
          <Label>Weight</Label>
          <span className="text-[10px] text-zinc-500">{weight.toFixed(2)}</span>
        </div>
        <Slider
          min={0}
          max={2}
          step={0.05}
          value={weight}
          aria-label="Prompt weight"
          onValueChange={(value) => setValue('weight', value, { shouldDirty: true })}
        />
      </div>
    </InspectorSection>
  )
}
