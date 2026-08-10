import type { ConnectionTester } from '../../store/settingsStore'
import { useSettingsStore } from '../../store/settingsStore'
import { testConnection as testComfyConnection } from '../../services/comfy'
import { ScrollArea } from '../ui'
import { SettingsFormView } from './SettingsFormView'

interface SettingsPanelProps {
  connectionTester?: ConnectionTester
}

/** Adapts the non-throwing Comfy service result to the settings store tester contract. */
const defaultConnectionTester: ConnectionTester = async (settings) => {
  const result = await testComfyConnection(settings)
  if (!result.ok) throw new Error(result.message)
  return { message: result.message, latency: result.latency }
}

export function SettingsPanel({ connectionTester }: SettingsPanelProps) {
  const settings = useSettingsStore((state) => state.settings)
  const connection = useSettingsStore((state) => state.connection)
  const theme = useSettingsStore((state) => state.theme)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const replaceSettings = useSettingsStore((state) => state.replaceSettings)
  const resetSettings = useSettingsStore((state) => state.resetSettings)
  const testConnection = useSettingsStore((state) => state.testConnection)

  return (
    <ScrollArea className="size-full bg-[#0b0c10]">
      <SettingsFormView
        settings={settings}
        theme={theme}
        connection={connection}
        onThemeChange={setTheme}
        onSave={replaceSettings}
        onReset={resetSettings}
        onTest={async () => {
          await testConnection(connectionTester ?? defaultConnectionTester)
        }}
      />
    </ScrollArea>
  )
}
