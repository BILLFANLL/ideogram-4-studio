import type { InputHTMLAttributes } from 'react'
import { Input, Label, Textarea } from '../ui'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export function InspectorField({ label, id, ...props }: FieldProps) {
  const fieldId = id ?? `inspector-${label.toLowerCase().replaceAll(' ', '-')}`
  return (
    <div className="space-y-1.5">
      <Label htmlFor={fieldId}>{label}</Label>
      <Input id={fieldId} {...props} />
    </div>
  )
}

interface TextAreaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
}

export function InspectorTextArea({ label, id, ...props }: TextAreaFieldProps) {
  const fieldId = id ?? `inspector-${label.toLowerCase().replaceAll(' ', '-')}`
  return (
    <div className="space-y-1.5">
      <Label htmlFor={fieldId}>{label}</Label>
      <Textarea id={fieldId} {...props} />
    </div>
  )
}

interface NumericGridProps {
  fields: Array<{ label: string; input: InputHTMLAttributes<HTMLInputElement> }>
}

export function NumericGrid({ fields }: NumericGridProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {fields.map(({ label, input }) => (
        <label
          key={label}
          className="flex h-8 items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-2"
        >
          <span className="w-3 text-[10px] font-semibold uppercase text-zinc-600">{label}</span>
          <input
            type="number"
            aria-label={label}
            className="min-w-0 flex-1 bg-transparent text-right text-xs text-zinc-200 outline-none"
            {...input}
          />
        </label>
      ))}
    </div>
  )
}
