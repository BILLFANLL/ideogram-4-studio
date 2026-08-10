import { useLayoutEffect } from 'react'

import { useSettingsStore } from '@/store/settingsStore'
import type { AppTheme } from '@/types'

const THEME_COLORS: Record<AppTheme, string> = {
  dark: '#08090c',
  light: '#f4f5f7',
}

/** Synchronizes the persisted appearance preference with browser-native surfaces. */
export function useThemeSync(): AppTheme {
  const theme = useSettingsStore((state) => state.theme)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    document
      .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  return theme
}
