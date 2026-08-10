import { useQuery } from '@tanstack/react-query'

import { ComfyClient } from '@/services/comfy'
import { VERIFIED_RESOLUTION_SCHEMA, parseResolutionSchema } from '@/services/resolution'
import { redactSettings } from '@/services/settings'
import { useSettingsStore } from '@/store/settingsStore'

export function useResolutionSchema(enabled: boolean) {
  const settings = useSettingsStore((state) => state.settings)
  const safeSettings = redactSettings(settings)
  const endpointIdentity = [
    safeSettings.serverUrl,
    safeSettings.proxy,
    settings.apiKey.length,
  ].join('|')

  const query = useQuery({
    queryKey: ['comfy-object-info', 'ResolutionSelector', endpointIdentity],
    queryFn: async ({ signal }) => {
      const objectInfo = await new ComfyClient(settings).objectInfo('ResolutionSelector', signal)
      return parseResolutionSchema(objectInfo)
    },
    enabled,
    retry: false,
    staleTime: 5 * 60_000,
  })

  return {
    ...query,
    schema: query.data ?? VERIFIED_RESOLUTION_SCHEMA,
  }
}
