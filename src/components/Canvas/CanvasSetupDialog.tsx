import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { FolderOpen, Frame, LoaderCircle, Upload, Wifi, WifiOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useResolutionSchema } from '@/hooks/useResolutionSchema'
import {
  calculateResolution,
  normalizeResolutionSelection,
  type ResolutionAspectRatio,
  type ResolutionSelection,
} from '@/services/resolution'
import type { CanvasFormat } from '@/types'
import { AspectRatioPicker } from './AspectRatioPicker'
import { ResolutionControls } from './ResolutionControls'

export type CanvasSetupMode = 'initial' | 'new' | 'resize'

interface CanvasSetupValues extends ResolutionSelection {
  name: string
}

interface CanvasSetupDialogProps {
  open: boolean
  mode: CanvasSetupMode
  canvasName: string
  currentFormat?: CanvasFormat
  elementCount?: number
  onOpenChange: (open: boolean) => void
  onConfirm: (values: CanvasSetupValues) => void
  onOpenWorkspace?: () => void
  onImportWorkspace?: () => void
}

const DEFAULT_SELECTION = normalizeResolutionSelection(undefined)

export function CanvasSetupDialog(props: CanvasSetupDialogProps) {
  const required = props.mode === 'initial'
  const { schema, isFetching, isError } = useResolutionSchema(props.open)
  const { control, register, reset, handleSubmit, setValue } = useForm<CanvasSetupValues>({
    defaultValues: { name: 'Untitled Studio', ...DEFAULT_SELECTION },
  })

  useEffect(() => {
    if (!props.open) return
    const selection =
      props.mode === 'resize' && props.currentFormat
        ? normalizeResolutionSelection(props.currentFormat)
        : normalizeResolutionSelection(undefined)
    reset({
      name: props.mode === 'resize' ? props.canvasName : 'Untitled Studio',
      ...selection,
    })
  }, [props.canvasName, props.currentFormat, props.mode, props.open, reset])

  const watched = useWatch({ control })
  const selection = normalizeResolutionSelection(watched, schema)
  const dimensions = calculateResolution(selection)
  const updateSelection = (patch: Partial<ResolutionSelection>) => {
    const next = normalizeResolutionSelection({ ...selection, ...patch }, schema)
    setValue('aspect_ratio', next.aspect_ratio, { shouldDirty: true })
    setValue('megapixels', next.megapixels, { shouldDirty: true })
    setValue('multiple', next.multiple, { shouldDirty: true })
  }

  const title =
    props.mode === 'resize'
      ? 'Canvas resolution'
      : props.mode === 'new'
        ? 'Create a new canvas'
        : 'Set up your canvas'
  const action = props.mode === 'resize' ? 'Apply resolution' : 'Create canvas'

  return (
    <Dialog open={props.open} dismissible={!required} onOpenChange={props.onOpenChange}>
      <DialogContent
        className="max-h-[calc(100vh-2rem)] max-w-[760px] overflow-y-auto p-0"
        showClose={!required}
      >
        <form
          onSubmit={handleSubmit((values) =>
            props.onConfirm({
              ...values,
              name: values.name.trim() || 'Untitled Studio',
              ...normalizeResolutionSelection(values, schema),
            }),
          )}
        >
          <div className="border-b border-white/[.07] bg-gradient-to-r from-violet-500/[.09] via-transparent to-transparent px-6 py-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-violet-400/20 bg-violet-500/15 text-violet-300">
                <Frame size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>
                  Choose the exact ComfyUI ratio and resolution before designing.
                </DialogDescription>
              </div>
              <div className="mr-7 flex items-center gap-1.5 rounded-full border border-white/[.07] bg-black/20 px-2.5 py-1 text-[9px] text-zinc-500">
                {isFetching ? (
                  <LoaderCircle size={11} className="animate-spin" />
                ) : isError ? (
                  <WifiOff size={11} />
                ) : (
                  <Wifi size={11} className="text-emerald-400" />
                )}
                {isFetching ? 'Syncing API' : isError ? 'Verified schema' : 'Live API schema'}
              </div>
            </div>
          </div>

          <div className="space-y-5 px-6 py-5">
            {props.mode !== 'resize' && (
              <div className="space-y-2">
                <Label htmlFor="canvas-name">Canvas name</Label>
                <Input id="canvas-name" autoFocus {...register('name')} />
              </div>
            )}
            <div className="space-y-2.5">
              <Label>Aspect ratio</Label>
              <AspectRatioPicker
                options={schema.aspect_ratio.options}
                value={selection.aspect_ratio as ResolutionAspectRatio}
                autoFocusSelected={props.mode === 'resize'}
                onChange={(aspect_ratio) => updateSelection({ aspect_ratio })}
              />
            </div>
            <ResolutionControls
              schema={schema}
              megapixels={selection.megapixels}
              multiple={selection.multiple}
              dimensions={dimensions}
              onMegapixelsChange={(megapixels) => updateSelection({ megapixels })}
              onMultipleChange={(multiple) => updateSelection({ multiple })}
            />
            {props.mode === 'new' && Boolean(props.elementCount) && (
              <p className="text-[10px] text-amber-300/80">
                Creating this canvas replaces {props.elementCount} existing elements.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/[.07] bg-black/20 px-6 py-4">
            <div className="flex gap-1.5">
              {required && (
                <Button variant="ghost" size="sm" onClick={props.onOpenWorkspace}>
                  <FolderOpen size={13} /> Open saved
                </Button>
              )}
              {required && (
                <Button variant="ghost" size="sm" onClick={props.onImportWorkspace}>
                  <Upload size={13} /> Import JSON
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              {!required && (
                <Button variant="ghost" onClick={() => props.onOpenChange(false)}>
                  Cancel
                </Button>
              )}
              <Button type="submit">
                {action}
                <span className="text-white/50">
                  {dimensions.effective.width}×{dimensions.effective.height}
                </span>
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
