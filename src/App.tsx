import { Toaster } from 'sonner'

import { ErrorBoundary } from '@/components/layout/ErrorBoundary'
import { useThemeSync } from '@/hooks/useThemeSync'
import { StudioPage } from '@/pages/StudioPage'

export default function App() {
  const theme = useThemeSync()

  return (
    <>
      <ErrorBoundary>
        <StudioPage />
      </ErrorBoundary>
      <Toaster theme={theme} position="bottom-right" richColors closeButton />
    </>
  )
}
