import { useCallback, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { CanvasSetupDialog, CanvasWorkspace, type CanvasSetupMode } from '@/components/Canvas'
import { InspectorPanel } from '@/components/Inspector'
import { PreviewPanel } from '@/components/Preview'
import { PromptPreview } from '@/components/Prompt'
import { StudioSidebar } from '@/components/Sidebar'
import { BottomStatusBar, TopToolbar } from '@/components/Toolbar'
import { useCanvasKeyboardShortcuts } from '@/hooks/useCanvasKeyboardShortcuts'
import { useGeneration } from '@/hooks/useGeneration'
import { usePromptSync } from '@/hooks/usePromptSync'
import { useWorkspaceActions } from '@/hooks/useWorkspaceActions'
import { useCanvasStore, useSelectionStore, useSettingsStore, useWorkflowStore } from '@/store'
import { SettingsPage } from './SettingsPage'
import type { CanvasFormat } from '@/types'

export function StudioPage() {
  const [showInspector, setShowInspector] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [setupMode, setSetupMode] = useState<CanvasSetupMode | null>(null)
  const canvasHydrated = useCanvasStore((state) => state.hasHydrated)
  const document = useCanvasStore((state) => state.document)
  const hasExplicitCanvas = useCanvasStore((state) => state.hasExplicitCanvas)
  const canUndo = useCanvasStore((state) => state.canUndo)
  const canRedo = useCanvasStore((state) => state.canRedo)
  const undo = useCanvasStore((state) => state.undo)
  const redo = useCanvasStore((state) => state.redo)
  const toggleGrid = useCanvasStore((state) => state.toggleGrid)
  const selectedIds = useSelectionStore((state) => state.selectedIds)
  const workflow = useWorkflowStore((state) => state.config)
  const progress = useWorkflowStore((state) => state.progress)
  const setQuality = useWorkflowStore((state) => state.setQuality)
  const connection = useSettingsStore((state) => state.connection)
  const workspace = useWorkspaceActions()
  const generation = useGeneration()
  const setupOpen = canvasHydrated && (!hasExplicitCanvas || setupMode !== null)
  const activeSetupMode: CanvasSetupMode = !hasExplicitCanvas ? 'initial' : (setupMode ?? 'new')

  usePromptSync()
  useCanvasKeyboardShortcuts({
    enabled: !setupOpen && !showSettings,
    onSave: workspace.save,
    onOpen: workspace.open,
  })
  const generate = useCallback(() => generation.generate(), [generation])
  const confirmCanvasSetup = useCallback(
    (values: CanvasFormat & { name: string }) => {
      const format = {
        aspect_ratio: values.aspect_ratio,
        megapixels: values.megapixels,
        multiple: values.multiple,
      }
      if (activeSetupMode === 'resize') {
        useCanvasStore.getState().setCanvasFormat(format)
      } else {
        useCanvasStore.getState().createNewDocument({ name: values.name, format })
      }
      setSetupMode(null)
    },
    [activeSetupMode],
  )
  const changeSetupOpen = useCallback(
    (open: boolean) => {
      if (!open && activeSetupMode !== 'initial') setSetupMode(null)
    },
    [activeSetupMode],
  )

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#08090c]">
      <TopToolbar
        name={document.name}
        width={document.width}
        height={document.height}
        aspectRatio={document.format.aspect_ratio}
        quality={workflow.quality}
        canUndo={canUndo}
        canRedo={canRedo}
        showGrid={document.viewport.showGrid}
        showInspector={showInspector}
        progress={progress}
        connectionOnline={connection.status === 'connected'}
        onUndo={undo}
        onRedo={redo}
        onSave={workspace.save}
        onNewCanvas={() => setSetupMode('new')}
        onOpen={workspace.open}
        onImport={workspace.importJson}
        onExport={workspace.exportJson}
        onToggleGrid={toggleGrid}
        onToggleInspector={() => setShowInspector((value) => !value)}
        onQualityChange={setQuality}
        onCanvasResolution={() => setSetupMode('resize')}
        onSettings={() => setShowSettings(true)}
        onGenerate={generate}
      />
      <div
        className="studio-grid min-h-0 flex-1"
        style={{ '--inspector-width': showInspector ? '278px' : '0px' } as React.CSSProperties}
      >
        <StudioSidebar />
        <CanvasWorkspace />
        <div className="flex h-full min-h-0 min-w-0 overflow-hidden">
          {showInspector && <InspectorPanel />}
        </div>
        <aside className="preview-rail glass-panel min-h-0 flex-col border-l border-white/[.065]">
          <div className="flex min-h-0 basis-[56%] flex-col border-b border-white/[.065]">
            <PreviewPanel onRegenerate={(record) => generation.generate(record)} />
          </div>
          <div className="flex min-h-0 basis-[44%] flex-col">
            <PromptPreview />
          </div>
        </aside>
      </div>
      <BottomStatusBar
        width={document.width}
        height={document.height}
        zoom={document.viewport.zoom}
        selectionCount={selectedIds.length}
        elementCount={document.elements.length}
        progress={progress}
        provider="Ideogram 4 · ComfyUI"
      />
      <AnimatePresence>
        {showSettings && <SettingsPage onClose={() => setShowSettings(false)} />}
      </AnimatePresence>
      <CanvasSetupDialog
        open={setupOpen}
        mode={activeSetupMode}
        canvasName={document.name}
        currentFormat={activeSetupMode === 'resize' ? document.format : undefined}
        elementCount={document.elements.length}
        onOpenChange={changeSetupOpen}
        onConfirm={confirmCanvasSetup}
        onOpenWorkspace={workspace.open}
        onImportWorkspace={workspace.importJson}
      />
    </div>
  )
}
