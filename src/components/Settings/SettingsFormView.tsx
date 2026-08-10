import { Eye, EyeOff, PlugZap, RotateCcw, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { AppTheme, ComfySettings, ConnectionState } from '../../types'
import { Button, Input, Label, Switch } from '../ui'
import { AppearanceSettings } from './AppearanceSettings'
import { ConnectionStatus } from './ConnectionStatus'

interface SettingsFormViewProps {
  settings: ComfySettings
  theme: AppTheme
  connection: ConnectionState
  onThemeChange: (theme: AppTheme) => void
  onSave: (settings: ComfySettings) => void
  onTest: (settings: ComfySettings) => void | Promise<void>
  onReset?: () => void
}

export function SettingsFormView({
  settings,
  theme,
  connection,
  onThemeChange,
  onSave,
  onTest,
  onReset,
}: SettingsFormViewProps) {
  const {
    control,
    register,
    reset,
    handleSubmit,
    getValues,
    formState: { isDirty },
  } = useForm<ComfySettings>({ defaultValues: settings })
  const [showApiKey, setShowApiKey] = useState(false)

  useEffect(() => reset(settings), [reset, settings])

  const test = async () => {
    const values = getValues()
    onSave(values)
    await onTest(values)
  }

  return (
    <form onSubmit={handleSubmit(onSave)} className="mx-auto w-full max-w-2xl space-y-6 p-5">
      <AppearanceSettings theme={theme} onThemeChange={onThemeChange} />
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-zinc-100">ComfyUI connection</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Connect the studio to your generation server. Credentials stay in this browser.
        </p>
      </div>
      <ConnectionStatus connection={connection} />
      <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 shadow-xl shadow-black/10">
        <div className="space-y-1.5">
          <Label htmlFor="server-url">Server URL</Label>
          <Input
            id="server-url"
            type="url"
            placeholder="https://comfy.example.com"
            autoComplete="url"
            required
            {...register('serverUrl')}
          />
          <p className="text-[10px] text-zinc-600">The connection test calls GET /system_stats.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="api-key">
            API Key <span className="font-normal text-zinc-600">(optional)</span>
          </Label>
          <div className="relative">
            <Input
              id="api-key"
              type={showApiKey ? 'text' : 'password'}
              autoComplete="off"
              className="pr-10"
              {...register('apiKey')}
            />
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
              className="absolute right-1 top-1"
              onClick={() => setShowApiKey((value) => !value)}
            >
              {showApiKey ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="timeout">Timeout (ms)</Label>
            <Input
              id="timeout"
              type="number"
              min={1000}
              step={1000}
              {...register('timeout', { valueAsNumber: true, min: 1000 })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="retry">Retry attempts</Label>
            <Input
              id="retry"
              type="number"
              min={0}
              max={10}
              {...register('retry', { valueAsNumber: true, min: 0, max: 10 })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="history-limit">History limit</Label>
            <Input
              id="history-limit"
              type="number"
              min={1}
              max={500}
              {...register('historyLimit', { valueAsNumber: true, min: 1, max: 500 })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="proxy">
            Proxy URL <span className="font-normal text-zinc-600">(optional)</span>
          </Label>
          <Input
            id="proxy"
            type="text"
            placeholder="/comfy-api or https://proxy.example.com"
            {...register('proxy')}
          />
        </div>
        <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/15 px-3 py-2.5">
          <div>
            <Label htmlFor="reconnect" className="text-zinc-300">
              Automatic reconnect
            </Label>
            <p className="mt-0.5 text-[10px] text-zinc-600">
              Retry when the server becomes unavailable.
            </p>
          </div>
          <Controller
            name="reconnect"
            control={control}
            render={({ field }) => (
              <Switch id="reconnect" checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            onReset?.()
            setShowApiKey(false)
          }}
          disabled={!onReset}
        >
          <RotateCcw className="size-3.5" /> Reset defaults
        </Button>
        <div className="flex gap-2">
          <Button type="submit" variant="secondary" disabled={!isDirty}>
            <Save className="size-3.5" /> Save
          </Button>
          <Button type="button" disabled={connection.status === 'testing'} onClick={test}>
            <PlugZap className="size-3.5" />{' '}
            {connection.status === 'testing' ? 'Testing…' : 'Test Connection'}
          </Button>
        </div>
      </div>
    </form>
  )
}
