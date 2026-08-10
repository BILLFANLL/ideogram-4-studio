import type { ElementStyle } from '@/types'
import {
  LETTER_SPACING_OPTIONS,
  TEXT_CASE_OPTIONS,
  TEXT_EFFECT_OPTIONS,
  TEXT_ORIENTATION_OPTIONS,
  TEXT_WEIGHT_OPTIONS,
  TYPEFACE_OPTIONS,
  type TypographyKey,
} from '@/services/typography'

import { ChoiceChips } from './ChoiceChips'

interface TypographyControlsProps {
  style: Pick<ElementStyle, TypographyKey>
  onChange: (key: TypographyKey, value: string) => void
}

export function TypographyControls({ style, onChange }: TypographyControlsProps) {
  return (
    <div className="space-y-4">
      <ChoiceChips
        label="Typeface category"
        value={style.typefaceCategory ?? ''}
        options={TYPEFACE_OPTIONS}
        onChange={(value) => onChange('typefaceCategory', value)}
      />
      <ChoiceChips
        label="Weight"
        value={style.textWeight ?? ''}
        options={TEXT_WEIGHT_OPTIONS}
        onChange={(value) => onChange('textWeight', value)}
      />
      <ChoiceChips
        label="Letter case"
        value={style.textCase ?? ''}
        options={TEXT_CASE_OPTIONS}
        onChange={(value) => onChange('textCase', value)}
      />
      <ChoiceChips
        label="Letter spacing"
        value={style.letterSpacing ?? ''}
        options={LETTER_SPACING_OPTIONS}
        onChange={(value) => onChange('letterSpacing', value)}
      />
      <ChoiceChips
        label="Orientation"
        value={style.textOrientation ?? ''}
        options={TEXT_ORIENTATION_OPTIONS}
        onChange={(value) => onChange('textOrientation', value)}
      />
      <ChoiceChips
        label="Effect"
        value={style.textEffect ?? ''}
        options={TEXT_EFFECT_OPTIONS}
        onChange={(value) => onChange('textEffect', value)}
      />
    </div>
  )
}
